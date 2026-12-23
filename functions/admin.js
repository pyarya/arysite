// /admin — visitor dashboard behind a login form.
// GET shows the login page or the dashboard; POST logs in or out. Sessions are a signed, HttpOnly cookie.
import { ensureSchema } from "../analytics/db.js";

const TZ_DEFAULT = "America/Edmonton";
const RESUME = "/Resume.pdf"; // the path src/scripts/analytics.js records for a Resume.pdf click

// Networks that belong to internet/mobile providers, VPNs or relays rather than a workplace.
// For these, "Person from <city>" says more than "Person from Telus".
const ISP =
  /telus|shaw|rogers|bell canada|bell mobility|videotron|vidéotron|cogeco|eastlink|freedom mobile|sasktel|teksavvy|distributel|novus|comcast|verizon|at&t|att-|t-mobile|tmobile|charter|spectrum|cox comm|centurylink|lumen|frontier|altice|optimum|sprint|google fiber|starlink|space exploration|vodafone|orange|telefonica|deutsche telekom|bt |virgin|sky |airtel|jio|reliance|bharti|icloud|cloudflare|akamai|fastly|nordvpn|expressvpn|mullvad|private relay|digitalocean|ovh|hetzner|linode|m247|datacamp|choopa|vultr/i;

const isCompany = (org) => !!org && !ISP.test(org);

// Likely-bot heuristics, applied when the dashboard is shown (nothing is deleted, the toggle shows them again).
// Automated clients that still announce themselves somewhere in the user agent:
const BOT_UA = /bot|crawl|spider|slurp|headless|phantom|selenium|puppeteer|playwright|python|curl|wget|go-http|okhttp|java\/|axios|node-fetch|scrapy|httpclient|libwww|preview|monitor|scan/i;
// Cloud and hosting networks: scrapers and scanners live here, people rarely browse from them.
// (Akamai, Cloudflare and Fastly are left out: iCloud Private Relay and WARP users exit through them.
// Amazon, Google, Microsoft, Oracle, Alibaba and Tencent too: their office networks share a name with their clouds.)
const HOSTING = /\baws\b|google cloud|azure|digitalocean|ovh|hetzner|linode|huawei cloud|scaleway|contabo|leaseweb|vultr|choopa|hostinger|ionos|hostwinds|colocrossing|psychz|quadranet|servers\.com|hosting|data ?cent(er|re)|\bserver/i;

function botReason(v) {
  // checked before the label: email link scanners open named links too
  if (BOT_UA.test(v.user_agent || "")) return "automated user agent";
  if (v.label) return ""; // a named link was opened by a person you sent it to
  if (v.org && HOSTING.test(v.org)) return `hosting network (${v.org})`;
  if (v.visits > 0 && v.total_ms === 0) return "never stayed on a page (0s every visit)";
  return "";
}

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

// Dashboard look: the site's 98.css desktop (98.css itself is served from /98/).
const DASH_CSS = `
  body { margin:0; min-height:100vh; background:#3a6fd0 url(/images/clouds.jpg) center/cover fixed; color:#222;
         font-family:"Pixelated MS Sans Serif",Arial; font-size:11px; }
  .wrap { max-width:1200px; margin:0 auto; padding:22px; display:flex; flex-direction:column; gap:18px; }
  .title-bar-text img { width:16px; height:16px; vertical-align:-4px; margin-right:4px; }
  .window-body { margin:10px 12px 12px; }
  .toolbar { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
  .toolbar a { text-decoration:none; }
  .toolbar form { margin:0 0 0 auto; }
  .stats { display:flex; gap:10px; flex-wrap:wrap; margin-top:12px; }
  .stats div { flex:1; min-width:130px; padding:8px 10px; background:#fff;
               box-shadow:inset -1px -1px #fff,inset 1px 1px grey,inset -2px -2px #dfdfdf,inset 2px 2px #0a0a0a; }
  .stats strong { display:block; font-size:22px; line-height:1.1; }
  .tahoma, .sunken-panel table, .link, input[type=text] { font-family:Tahoma,Verdana,"Segoe UI",sans-serif; -webkit-font-smoothing:auto; }
  .tahoma { font-size:12.5px; line-height:1.5; }
  fieldset p { margin:0 0 8px; }
  .linkrow { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
  .linkrow input { flex:1; min-width:220px; }
  .linkrow input[readonly] { color:#222; }
  details summary { cursor:pointer; margin-top:10px; }
  .filters { display:flex; gap:18px; flex-wrap:wrap; margin-bottom:8px; }
  .sunken-panel { height:auto; width:100%; }
  .sunken-panel table { width:100%; font-size:13px; }
  .sunken-panel td, .sunken-panel th { padding:3px 6px; vertical-align:top; }
  .num { text-align:right; }
  tr.row { cursor:pointer; }
  tr.row:hover > td, tr.row:focus > td { background:navy; color:#fff; outline:none; }
  tr.row:hover .net, tr.row:hover .why, tr.row:focus .net, tr.row:focus .why { color:#ddd; }
  .anon { font-weight:normal; }
  .net, .ua { display:block; font-size:11.5px; color:#555; white-space:normal; }
  .why { display:block; font-size:11.5px; color:#900; }
  tr.sub > td { background:#f4f4f4; white-space:normal; }
  table.inner { width:100%; font-size:12.5px; background:#fff; border-collapse:collapse; }
  table.inner th { background:silver; }
  table.inner td, table.inner th { border:1px solid #c8c8c8; white-space:normal; }
  .ref { max-width:28ch; overflow-wrap:anywhere; }
  .link { font-size:12.5px; overflow-wrap:anywhere; }
  body.only-named tbody.visitor:not(.named) { display:none; }
  body:not(.show-bots) tbody.visitor.bot { display:none; }
  .status-bar-field { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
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

  const [{ results: visitors }, { results: visits }] = await db.batch([
    db.prepare(
      `SELECT v.*, COUNT(s.id) AS visits, COALESCE(SUM(s.duration_ms), 0) AS total_ms
       FROM (SELECT * FROM visitors ORDER BY last_seen DESC LIMIT 500) v LEFT JOIN visits s ON s.visitor_id = v.id
       GROUP BY v.id ORDER BY v.last_seen DESC`,
    ),
    db.prepare(
      `SELECT * FROM visits WHERE visitor_id IN (SELECT id FROM visitors ORDER BY last_seen DESC LIMIT 500)
       ORDER BY started_at DESC LIMIT 5000`,
    ),
  ]);

  const byVisitor = new Map();
  for (const v of visits) {
    if (!byVisitor.has(v.visitor_id)) byVisitor.set(v.visitor_id, []);
    byVisitor.get(v.visitor_id).push(v);
  }

  // the summary counts people only; likely bots are listed (behind a toggle) but not counted
  const people = visitors.filter((v) => !botReason(v));
  const bots = visitors.length - people.length;
  const totalVisits = people.reduce((n, v) => n + v.visits, 0);
  const totalMs = people.reduce((n, v) => n + v.total_ms, 0);
  const companies = people.filter((v) => v.label || isCompany(v.org)).length;

  const rows = visitors
    .map((v) => {
      const list = byVisitor.get(v.id) || [];
      const sawResume = list.some((s) => s.pages.includes(`"${RESUME}"`));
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
      const why = botReason(v);
      const who = `<strong class="${known ? "" : "anon"}">${esc(displayName(v))}</strong>
        <span class="net">${esc(v.org ? `network: ${v.org}` : "network: unknown")} · id ${esc(v.id.slice(0, 6))}</span>
        ${sawResume ? `<span class="net"><b>opened Resume.pdf</b></span>` : ""}
        ${why ? `<span class="why">likely bot: ${esc(why)}</span>` : ""}`;
      return `<tbody class="visitor${known ? " named" : ""}${why ? " bot" : ""}">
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
<link rel="icon" href="/images/misc/icon.png">
<link rel="stylesheet" href="/98/98.css">
<style>${DASH_CSS}</style></head><body>
<main class="wrap">
<section class="window">
  <div class="title-bar">
    <div class="title-bar-text"><img src="/images/misc/icon.png" alt="">Visitors</div>
    <div class="title-bar-controls"><button type="button" aria-label="Close" onclick="location.href='/'"></button></div>
  </div>
  <div class="window-body">
    <div class="toolbar">
      <button type="button" onclick="location.href='/'">&lt; Website</button>
      <button type="button" onclick="location.href='/projects'">Projects</button>
      <form method="post" action="/admin"><input type="hidden" name="action" value="logout"><button type="submit">Log Out</button></form>
    </div>
    <div class="stats">
      <div><strong>${people.length}</strong>visitors</div>
      <div><strong>${companies}</strong>from a company network</div>
      <div><strong>${totalVisits}</strong>visits</div>
      <div><strong>${esc(dur(totalVisits ? totalMs / totalVisits : 0))}</strong>avg visit length</div>
      <div><strong>${bots}</strong>likely bots (not counted)</div>
    </div>
  </div>
</section>

<section class="window">
  <div class="title-bar"><div class="title-bar-text">Your link</div></div>
  <div class="window-body">
    <p class="tahoma" style="margin-top:0">Same link for everyone. Visitors on a company network show up as "Person from &lt;company&gt;"; anyone on home wifi or mobile data shows as "Person from &lt;city&gt;".</p>
    <div class="linkrow"><input type="text" id="main" readonly aria-label="your link"><button id="copyMain" type="button">Copy</button></div>
    <details><summary>Optional: name a specific person</summary>
      <p class="tahoma">Whoever opens this link shows up under the name you type, instead of their company.</p>
      <div class="linkrow"><input type="text" id="name" placeholder="e.g. jane-shopify" maxlength="60" aria-label="name"><button id="copy" type="button">Copy named link</button></div>
      <p id="link" class="link"></p>
    </details>
  </div>
</section>

<section class="window">
  <div class="title-bar"><div class="title-bar-text">Visitors - Details</div></div>
  <div class="window-body">
    <div class="filters">
      <span><input type="checkbox" id="onlyNamed"><label for="onlyNamed">Only company networks and named links</label></span>
      <span><input type="checkbox" id="showBots"><label for="showBots">Show likely bots (${bots})</label></span>
    </div>
    <div class="sunken-panel">
      <table>
        <thead><tr><th>User</th><th class="num">Visits</th><th>First visited</th><th>Last visited</th><th>Location</th><th class="num">Total time</th><th class="num">Avg visit</th></tr></thead>
        ${rows || '<tbody><tr><td colspan="7">no visitors yet</td></tr></tbody>'}
      </table>
    </div>
  </div>
  <div class="status-bar">
    <p class="status-bar-field">Times in ${esc(tz)}</p>
    <p class="status-bar-field">Location is approximate (from IP)</p>
    <p class="status-bar-field">Click a row for each visit</p>
    <p class="status-bar-field">Your own visits from this browser are not counted</p>
  </div>
</section>
</main>

<script>
  try { localStorage.setItem("aa_notrack", "1"); } catch (e) {}
  document.querySelectorAll("tr.row").forEach((r) => {
    const toggle = () => { const s = r.nextElementSibling; s.hidden = !s.hidden; };
    r.addEventListener("click", toggle);
    r.addEventListener("keydown", (e) => { if (e.key === "Enter") toggle(); });
  });
  document.getElementById("onlyNamed").addEventListener("change", (e) => document.body.classList.toggle("only-named", e.target.checked));
  document.getElementById("showBots").addEventListener("change", (e) => document.body.classList.toggle("show-bots", e.target.checked));
  const mainUrl = location.origin + "/projects";
  const main = document.getElementById("main");
  main.value = mainUrl;
  const copy = async (url, btn) => {
    try { await navigator.clipboard.writeText(url); const t = btn.textContent; btn.textContent = "Copied!"; setTimeout(() => (btn.textContent = t), 1500); } catch (e) {}
  };
  const copyMain = document.getElementById("copyMain");
  copyMain.addEventListener("click", () => copy(mainUrl, copyMain));
  const name = document.getElementById("name"), out = document.getElementById("link"), copyNamed = document.getElementById("copy");
  const make = () => {
    const slug = name.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    out.textContent = slug ? mainUrl + "?r=" + slug : "";
    return out.textContent;
  };
  name.addEventListener("input", make);
  copyNamed.addEventListener("click", () => { const url = make(); if (url) copy(url, copyNamed); });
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
