// /admin — visitor dashboard behind a login form.
// GET shows the login page or the dashboard; POST logs in or out. Sessions are a signed, HttpOnly cookie.
import { ensureSchema } from "../analytics/db.js";

const TZ_DEFAULT = "America/Edmonton";

// Networks that belong to internet/mobile providers, VPNs or relays rather than a workplace.
// For these, "Person from <city>" says more than "Person from Telus".
const ISP =
  /telus|shaw|rogers|bell canada|bell mobility|videotron|vidéotron|cogeco|eastlink|freedom mobile|sasktel|teksavvy|distributel|novus|comcast|verizon|at&t|att-|t-mobile|tmobile|charter|spectrum|cox comm|centurylink|lumen|frontier|altice|optimum|sprint|google fiber|starlink|space exploration|vodafone|orange|telefonica|deutsche telekom|bt |virgin|sky |airtel|jio|reliance|bharti|icloud|cloudflare|akamai|fastly|nordvpn|expressvpn|mullvad|private relay|digitalocean|ovh|hetzner|linode|m247|datacamp|choopa|vultr/i;

const isCompany = (org) => !!org && !ISP.test(org);

function displayName(v) {
  if (v.label) return v.label;
  if (isCompany(v.org)) return `Person from ${v.org}`;
  return `Person from ${v.city || v.region || v.country || "somewhere"}`;
}

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function dur(ms) {
  const s = Math.round((ms || 0) / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function safeEqual(a, b) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

const COOKIE = "aa_admin";
const SESSION_DAYS = 7;

async function sign(password, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`aa-admin:${value}`));
  return btoa(String.fromCharCode(...new Uint8Array(mac))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c]);
}

// Cookie value is "<expiry ms>.<hmac>". It's keyed on the password, so changing the password logs everyone out.
async function makeSession(password) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  return `${exp}.${await sign(password, exp)}`;
}

async function validSession(request, password) {
  const cookie = request.headers.get("cookie") || "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, mac] = m[1].split(".");
  if (!exp || !mac || !(Number(exp) > Date.now())) return false;
  return safeEqual(mac, await sign(password, exp));
}

const cookieHeader = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

const BASE_CSS = `
  :root { --bg:#1c2127; --shade:#171a20; --fg:#f5f5f5; --dim:#9a99b0; --hi:#ffabff; }
  * { box-sizing:border-box; }
  body { margin:0 auto; max-width:1200px; padding:1.5rem 1rem; background:var(--bg); color:var(--fg);
         font-family:"Source Code Pro", ui-monospace, monospace; font-size:14px; }
  h1 { margin:0 0 1rem; color:var(--hi); }
  .cards { display:flex; flex-wrap:wrap; gap:.5rem; margin-bottom:1rem; }
  .cards div { background:var(--shade); border-radius:14px; padding:.6rem 1rem; min-width:9rem; }
  .cards strong { display:block; font-size:1.4rem; color:var(--hi); }
  .cards span, .anon, .ua, th { color:var(--dim); }
  .panel { background:var(--shade); border-radius:18px; padding:1rem; margin-bottom:1rem; overflow-x:auto; }
  table { border-collapse:collapse; width:100%; }
  th, td { text-align:left; padding:.45rem .6rem; border-bottom:1px solid #72718a44; vertical-align:top; }
  th { font-weight:500; white-space:nowrap; }
  .num { text-align:right; white-space:nowrap; }
  tr.row { cursor:pointer; } tr.row:hover, tr.row:focus { background:#ffffff0a; outline:none; }
  .inner { background:var(--bg); border-radius:10px; }
  .ref { max-width:22ch; overflow-wrap:anywhere; color:var(--dim); }
  .ua { font-size:.75rem; margin:.4rem 0 0; }
  .net { display:block; font-size:.72rem; color:var(--dim); margin-top:.15rem; }
  .anon { font-weight:500; color:#d8d7e8; }
  input, button { font:inherit; border-radius:9999px; border:1.5px solid var(--hi); background:none; color:var(--fg); padding:.35rem .8rem; }
  button { color:var(--hi); cursor:pointer; } button:hover { background:var(--hi); color:var(--bg); }
  .link { color:var(--hi); overflow-wrap:anywhere; }
  label { color:var(--dim); }
  body.only-named tbody.visitor:not(.named) { display:none; }
  .top { display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap; margin-bottom:1rem; }
  .top h1 { margin:0; }
  .top nav { display:flex; gap:.5rem; align-items:center; flex-wrap:wrap; }
  .top nav a { color:var(--dim); text-decoration:none; border-radius:9999px; padding:.35rem .8rem; }
  .top nav a:hover { color:var(--hi); }
  .top form { margin:0; }
`;

// Windows 98 "Log On" dialog, matching the site (98.css is served from /98/).
const LOGIN_CSS = `
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:16px; box-sizing:border-box;
         background:#3a6fd0 url(/images/clouds.jpg) center/cover fixed; font-family:"Pixelated MS Sans Serif",Arial; font-size:11px; }
  .window { width:min(360px,100%); }
  .title-bar-text img { width:16px; height:16px; vertical-align:-4px; margin-right:4px; }
  .window-body { display:flex; gap:14px; margin:14px 12px 12px; }
  .icon { width:40px; height:40px; flex:none; }
  form { flex:1; }
  p { margin:0 0 12px; line-height:1.4; }
  .field-row-stacked input { width:100%; box-sizing:border-box; }
  .buttons { display:flex; justify-content:flex-end; gap:6px; margin-top:14px; }
  .err { color:#c00; font-weight:bold; }
`;

function loginPage(error = "") {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="robots" content="noindex"><title>log in · analytics</title>
<link rel="icon" href="/images/misc/icon.png">
<link rel="stylesheet" href="/98/98.css">
<style>${LOGIN_CSS}</style></head><body>
<main class="window" role="dialog" aria-labelledby="t">
  <div class="title-bar">
    <div class="title-bar-text" id="t"><img src="/images/misc/icon.png" alt="">Log On to Visitors</div>
    <div class="title-bar-controls"><button type="button" aria-label="Close" onclick="location.href='/'"></button></div>
  </div>
  <div class="window-body">
    <img class="icon" src="/images/misc/icon.png" alt="">
    <form method="post" action="/admin">
      <p>${error ? `<span class="err">${esc(error)}</span>` : "Type your password to see who's been visiting."}</p>
      <input type="hidden" name="action" value="login">
      <div class="field-row-stacked">
        <label for="pw">Password:</label>
        <input id="pw" type="password" name="password" autocomplete="current-password" autofocus required>
      </div>
      <div class="buttons">
        <button type="submit" class="default">OK</button>
        <button type="button" onclick="location.href='/'">Cancel</button>
      </div>
    </form>
  </div>
</main>
<script>try { localStorage.setItem("aa_notrack", "1"); } catch (e) {}</script>
</body></html>`;
}

const HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "no-referrer",
};

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) {
    return new Response("Set the ADMIN_PASSWORD secret in Cloudflare Pages to enable /admin.", { status: 503 });
  }
  if (!(await validSession(request, env.ADMIN_PASSWORD))) {
    return new Response(loginPage(), { headers: HEADERS });
  }
  if (!env.DB) {
    return new Response("Bind a D1 database named DB to this Pages project to enable analytics.", { status: 503 });
  }

  const db = env.DB;
  await ensureSchema(db);
  const tz = env.ANALYTICS_TZ || TZ_DEFAULT;
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: tz, dateStyle: "medium", timeStyle: "short" });
  const when = (iso) => (iso ? fmt.format(new Date(iso)) : "");
  const where = (r) => [r.city, r.region, r.country].filter(Boolean).join(", ") || "unknown";

  const { results: visitors } = await db
    .prepare(
      `SELECT v.*, COUNT(s.id) AS visits, COALESCE(SUM(s.duration_ms), 0) AS total_ms
       FROM visitors v LEFT JOIN visits s ON s.visitor_id = v.id
       GROUP BY v.id ORDER BY v.last_seen DESC LIMIT 500`,
    )
    .all();

  const { results: visits } = await db
    .prepare(
      `SELECT * FROM visits WHERE visitor_id IN (SELECT id FROM visitors ORDER BY last_seen DESC LIMIT 500)
       ORDER BY started_at DESC LIMIT 5000`,
    )
    .all();

  const byVisitor = new Map();
  for (const v of visits) {
    if (!byVisitor.has(v.visitor_id)) byVisitor.set(v.visitor_id, []);
    byVisitor.get(v.visitor_id).push(v);
  }

  const totalVisits = visitors.reduce((n, v) => n + v.visits, 0);
  const totalMs = visitors.reduce((n, v) => n + v.total_ms, 0);
  const companies = visitors.filter((v) => v.label || isCompany(v.org)).length;

  const rows = visitors
    .map((v) => {
      const list = byVisitor.get(v.id) || [];
      const detail = list
        .map((s) => {
          let pages = [];
          try {
            pages = JSON.parse(s.pages);
          } catch {}
          return `<tr><td>${esc(when(s.started_at))}</td><td>${esc(dur(s.duration_ms))}</td><td>${esc(where(s))}</td>
            <td>${pages.map(esc).join(" → ")}</td><td class="ref">${esc(s.referrer || "")}</td></tr>`;
        })
        .join("");
      const known = v.label || isCompany(v.org);
      const who = `<strong class="${known ? "" : "anon"}">${esc(displayName(v))}</strong>
        <span class="net">${esc(v.org ? `network: ${v.org}` : "network: unknown")} · id ${esc(v.id.slice(0, 6))}</span>`;
      return `<tbody class="visitor${known ? " named" : ""}">
        <tr class="row" tabindex="0">
          <td>${who}</td><td class="num">${v.visits}</td>
          <td>${esc(when(v.first_seen))}</td><td>${esc(when(v.last_seen))}</td>
          <td>${esc(where(v))}</td>
          <td class="num">${esc(dur(v.total_ms))}</td>
          <td class="num">${esc(dur(v.visits ? v.total_ms / v.visits : 0))}</td>
        </tr>
        <tr class="sub" hidden><td colspan="7">
          <table class="inner"><thead><tr><th>visit started</th><th>length</th><th>location</th><th>pages</th><th>came from</th></tr></thead>
          <tbody>${detail || '<tr><td colspan="5">no visits</td></tr>'}</tbody></table>
          <p class="ua">${esc(v.user_agent || "")}</p>
        </td></tr>
      </tbody>`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="robots" content="noindex"><title>visitors · analytics</title>
<style>
${BASE_CSS}
</style></head><body>
<header class="top">
  <h1>visitors</h1>
  <nav>
    <a href="/">← website</a>
    <a href="/projects">projects</a>
    <form method="post" action="/admin"><input type="hidden" name="action" value="logout"><button type="submit">log out</button></form>
  </nav>
</header>
<div class="cards">
  <div><strong>${visitors.length}</strong><span>visitors</span></div>
  <div><strong>${companies}</strong><span>from a company network</span></div>
  <div><strong>${totalVisits}</strong><span>visits</span></div>
  <div><strong>${esc(dur(totalVisits ? totalMs / totalVisits : 0))}</strong><span>avg visit length</span></div>
</div>

<div class="panel">
  <p style="margin-top:0">your link, same for everyone. Visitors on a company network show up as "Person from &lt;company&gt;"; anyone on home wifi or mobile data shows as "Person from &lt;city&gt;".</p>
  <span id="main" class="link"></span> <button id="copyMain" type="button">copy</button>
  <details style="margin-top:.75rem"><summary style="cursor:pointer;color:var(--dim)">optional: name a specific person</summary>
    <p>whoever opens this link shows up under the name you type, instead of their company.</p>
    <input id="name" placeholder="e.g. jane-shopify" maxlength="60">
    <button id="copy" type="button">copy named link</button>
    <p id="link" class="link"></p>
  </details>
</div>

<div class="panel">
  <label><input type="checkbox" id="onlyNamed" style="padding:0"> only show company networks and named links</label>
  <table>
    <thead><tr><th>user</th><th class="num">visits</th><th>first visited</th><th>last visited</th><th>location</th><th class="num">total time</th><th class="num">avg visit</th></tr></thead>
    ${rows || '<tbody><tr><td colspan="7">no visitors yet</td></tr></tbody>'}
  </table>
  <p class="ua">times in ${esc(tz)} · location is approximate (from IP) · click a row for each visit · your own visits from this browser are not counted</p>
</div>

<script>
  try { localStorage.setItem("aa_notrack", "1"); } catch (e) {}
  document.querySelectorAll("tr.row").forEach((r) => {
    const toggle = () => { const s = r.nextElementSibling; s.hidden = !s.hidden; };
    r.addEventListener("click", toggle);
    r.addEventListener("keydown", (e) => { if (e.key === "Enter") toggle(); });
  });
  document.getElementById("onlyNamed").addEventListener("change", (e) => document.body.classList.toggle("only-named", e.target.checked));
  const mainUrl = location.origin + "/projects";
  const main = document.getElementById("main");
  main.textContent = mainUrl;
  const copy = async (url, el) => {
    try { await navigator.clipboard.writeText(url); el.textContent = url + "  ✓ copied"; } catch (e) {}
  };
  document.getElementById("copyMain").addEventListener("click", () => copy(mainUrl, main));
  const name = document.getElementById("name"), out = document.getElementById("link");
  const make = () => {
    const slug = name.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    out.textContent = slug ? mainUrl + "?r=" + slug : "";
    return out.textContent;
  };
  name.addEventListener("input", make);
  document.getElementById("copy").addEventListener("click", () => { const url = make(); if (url) copy(url, out); });
</script>
</body></html>`;

  return new Response(html, { headers: HEADERS });
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) {
    return new Response("Set the ADMIN_PASSWORD secret in Cloudflare Pages to enable /admin.", { status: 503 });
  }
  let form;
  try {
    form = await request.formData();
  } catch {
    return new Response(loginPage(), { status: 400, headers: HEADERS });
  }

  if (form.get("action") === "logout") {
    return new Response(null, { status: 303, headers: { location: "/admin", "set-cookie": cookieHeader("", 0), "cache-control": "no-store" } });
  }

  const password = String(form.get("password") || "");
  if (!safeEqual(password, env.ADMIN_PASSWORD)) {
    await new Promise((r) => setTimeout(r, 750)); // slow down guessing
    return new Response(loginPage("wrong password, try again."), { status: 401, headers: HEADERS });
  }
  const session = await makeSession(env.ADMIN_PASSWORD);
  return new Response(null, {
    status: 303,
    headers: { location: "/admin", "set-cookie": cookieHeader(session, SESSION_DAYS * 86400), "cache-control": "no-store" },
  });
}
