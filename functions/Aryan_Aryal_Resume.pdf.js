// GET /Aryan_Aryal_Resume.pdf — the newest resume, compiled by Overleaf from its read-only share link.
// If Overleaf is slow or down, serves the last good copy, else the one in public/.
const TOKEN = "jtfnyyspfxxz"; // https://www.overleaf.com/read/<TOKEN>
const BASE = "https://www.overleaf.com";
const FRESH_MS = 60 * 1000; // ask Overleaf again after this long
const WAIT_MS = 10 * 1000; // the longest a visitor waits for Overleaf
const KEEP_S = 30 * 24 * 60 * 60; // how long the last good copy may stay in the cache

const BUSY = ["too-recently-compiled", "compile-in-progress"]; // Overleaf's answers when two people ask at once

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// Opens the share link as an anonymous visitor, compiles, and returns the PDF's bytes, or null if Overleaf is busy with
// another request for the same resume.
async function compile() {
  const cookies = new Map();
  const ask = async (path, body) => {
    const res = await fetch(BASE + path, {
      method: body ? "POST" : "GET",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; resume-fetcher)", // Workers send none by default
        accept: body ? "application/json" : "text/html",
        cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "),
        ...(body && { "content-type": "application/json", origin: BASE, referer: `${BASE}/read/${TOKEN}` }),
      },
      body: body && JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`${path} ${res.status}`);
    for (const c of res.headers.getSetCookie()) {
      const [, k, v] = c.match(/^([^=]+)=([^;]*)/) || [];
      if (k) cookies.set(k, v);
    }
    return res;
  };

  const html = await (await ask(`/read/${TOKEN}`)).text();
  const _csrf = html.match(/<meta name="ol-csrfToken" content="([^"]*)"/)?.[1];
  if (!_csrf) throw new Error("no csrf token");
  const { redirect } = await (await ask(`/read/${TOKEN}/grant`, { _csrf, confirmedByUser: true })).json();
  if (!/^\/project\/[0-9a-f]{24}$/.test(redirect)) throw new Error(`unexpected redirect ${redirect}`);

  const job = { _csrf, rootDoc_id: null, draft: false, check: "silent", incrementalCompilesEnabled: false };
  const out = await (await ask(`${redirect}/compile?auto_compile=true`, job)).json();
  if (BUSY.includes(out.status)) return null;
  const pdf = out.outputFiles?.find((f) => f.path === "output.pdf");
  if (out.status !== "success" || !pdf) throw new Error(`compile ${out.status}`);

  const url = new URL((out.pdfDownloadDomain || BASE) + pdf.url);
  if (out.compileGroup) url.searchParams.set("compileGroup", out.compileGroup);
  if (out.clsiServerId) url.searchParams.set("clsiserverid", out.clsiServerId);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`pdf ${res.status}`);
  const bytes = await res.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("not a pdf");
  return bytes;
}

const isFresh = (res) => res && Date.now() - Number(res.headers.get("x-compiled")) < FRESH_MS;

// Browsers must recheck every time, or they would keep showing an old resume.
function send(res, source) {
  const headers = new Headers(res.headers);
  headers.set("cache-control", "no-cache");
  headers.set("x-resume", source); // for checking which copy was served
  return new Response(res.body, { status: res.status, headers });
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default;
  const key = new URL("/Aryan_Aryal_Resume.pdf", request.url).href; // without the query, so ?x can't skip the cache
  const last = await cache.match(key);
  if (isFresh(last)) return send(last, "cached");

  const refresh = (async () => {
    try {
      let bytes;
      for (let tries = 0; !(bytes = await compile()); tries++) {
        if (tries === 3) throw new Error("still busy");
        await sleep(1500);
        const other = await cache.match(key); // the request that kept Overleaf busy may be done
        if (isFresh(other)) return send(other, "cached");
      }
      const headers = { "content-type": "application/pdf", "cache-control": `public, max-age=${KEEP_S}`, "x-compiled": String(Date.now()) };
      const res = new Response(bytes, { headers });
      await cache.put(key, res.clone());
      return send(res, "overleaf");
    } catch (e) {
      console.error("resume:", e.message);
      return null;
    }
  })();
  waitUntil(refresh); // a compile slower than WAIT_MS still gets cached for the next visitor

  const res = await Promise.race([refresh, sleep(WAIT_MS)]);
  if (res) return res;
  if (last) return send(last, "stale");
  return send(await env.ASSETS.fetch(new Request(key)), "local");
}
