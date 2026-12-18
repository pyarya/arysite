// GET /api/now-playing — the song Ary is playing on Spotify, else the last one played.
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN (see scripts/spotify-auth.mjs).

// shortcut: access token cached per isolate only; fine for a personal site's traffic.
let token = { value: "", expires: 0 };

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
  if (!res.ok) throw new Error(`token ${res.status}`);
  const j = await res.json();
  token = { value: j.access_token, expires: Date.now() + (j.expires_in - 60) * 1000 };
  return token.value;
}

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

export async function onRequestGet({ env }) {
  if (!env.SPOTIFY_REFRESH_TOKEN) return json({ error: "not configured" }, 503);
  try {
    const tok = await accessToken(env);
    const now = await spotify("currently-playing", tok);
    if (now.status === 200) {
      const j = await now.json();
      // item is null during ads; podcasts have no album, so fall through to the last song
      if (j.is_playing && j.item?.album) return json(song(j.item, true));
    } else if (now.status !== 204) throw new Error(`currently-playing ${now.status}`);

    const recent = await spotify("recently-played?limit=1", tok);
    if (!recent.ok) throw new Error(`recently-played ${recent.status}`);
    const last = (await recent.json()).items[0]?.track;
    return last ? json(song(last, false)) : json({ error: "nothing played" }, 404);
  } catch (e) {
    token.expires = 0; // a revoked or stale token gets refreshed on the next request
    return json({ error: String(e.message) }, 502);
  }
}

export function onRequest() {
  return new Response("method not allowed", { status: 405, headers: { allow: "GET" } });
}
