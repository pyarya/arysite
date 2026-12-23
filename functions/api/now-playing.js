// GET /api/now-playing — the song Ary is playing on Spotify, else the last one played.
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN (see scripts/spotify-auth.mjs).

// shortcut: access token cached per isolate only; fine for a personal site's traffic.
let token = { value: "", expires: 0 };
let failure = { until: 0, message: "" }; // after an error, don't ask Spotify again until then

async function accessToken(env) {
  if (Date.now() < token.expires) return token.value;
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      authorization: "Basic " + btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: env.SPOTIFY_REFRESH_TOKEN }),
  });
  if (!res.ok) throw failed("token", res);
  const j = await res.json();
  token = { value: j.access_token, expires: Date.now() + (j.expires_in - 60) * 1000 };
  return token.value;
}

const failed = (what, res) =>
  Object.assign(new Error(`${what} ${res.status}`), { status: res.status, retryAfter: Number(res.headers.get("retry-after")) || 0 });

const spotify = (path, tok) => fetch(`https://api.spotify.com/v1/me/player/${path}`, { headers: { authorization: `Bearer ${tok}` } });

const song = (t, playing) => ({
  playing,
  title: t.name,
  artist: t.artists.map((a) => a.name).join(", "),
  art: (t.album.images[1] || t.album.images[0])?.url || null,
  url: t.external_urls.spotify,
});

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": status === 200 ? "public, max-age=15" : "no-store" },
  });

// Function responses aren't edge-cached by themselves, so share one lookup per data center.
export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.SPOTIFY_REFRESH_TOKEN) return json({ error: "not configured" }, 503);
  const key = new URL("/api/now-playing", request.url).href; // without the query, so ?x can't skip the cache
  const hit = await caches.default.match(key);
  if (hit) return hit;
  if (Date.now() < failure.until) return json({ error: failure.message }, 502);
  const res = await lookup(env);
  if (res.ok) waitUntil(caches.default.put(key, res.clone()));
  return res;
}

async function lookup(env) {
  try {
    const tok = await accessToken(env);
    const now = await spotify("currently-playing", tok);
    if (now.status === 200) {
      const j = await now.json();
      // item is null during ads; podcasts have no album, so fall through to the last song
      if (j.is_playing && j.item?.album) return json(song(j.item, true));
    } else if (now.status !== 204) throw failed("currently-playing", now);

    const recent = await spotify("recently-played?limit=1", tok);
    if (!recent.ok) throw failed("recently-played", recent);
    const last = (await recent.json()).items[0]?.track;
    return last ? json(song(last, false)) : json({ error: "nothing played" }, 404);
  } catch (e) {
    if (e.status === 401) token.expires = 0; // a revoked or stale token gets refreshed on the next lookup
    // when rate limited, wait as long as Spotify asks (at most an hour)
    failure = { until: Date.now() + Math.min(Math.max(e.retryAfter || 0, 15), 3600) * 1000, message: String(e.message) };
    return json({ error: failure.message }, 502);
  }
}

export function onRequest() {
  return new Response("method not allowed", { status: 405, headers: { allow: "GET" } });
}
