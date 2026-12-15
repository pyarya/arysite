// Lightweight first-party visit tracking -> Cloudflare Pages Function (/api/track) -> D1.
// Records: who (tracked-link name or anonymous id), visits, first/last seen, location, time on site.
// Send someone a link like https://<site>/projects?r=jane-shopify to see their visits by name.

const VID = "aa_vid"; // persistent anonymous visitor id
const LABEL = "aa_label"; // name from a ?r= tracked link
const SESS = "aa_sess"; // current visit {id, last, ms}
const NOTRACK = "aa_notrack"; // set by visiting /admin so the owner isn't counted
const IDLE_MS = 30 * 60 * 1000; // a new visit starts after 30 min idle
const PING_MS = 15 * 1000;
const RESUME = "/Resume.pdf"; // must match RESUME in functions/admin.js

const store = (() => {
  try {
    const k = "__aa";
    localStorage.setItem(k, k);
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return null;
  }
})();

const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9-]/gi, "");

function shouldTrack() {
  if (!store || store.getItem(NOTRACK)) return false;
  // ?aa_debug lets local/automated testing through
  const debug = location.search.includes("aa_debug");
  if (navigator.webdriver && !debug) return false;
  if (["localhost", "127.0.0.1"].includes(location.hostname) && !debug) return false;
  return true;
}

function readLabelFromUrl() {
  const url = new URL(location.href);
  const r = url.searchParams.get("r") || url.searchParams.get("ref");
  if (!r) return;
  const clean = r.trim().slice(0, 60);
  if (clean) store.setItem(LABEL, clean);
  // keep the address bar clean so the tag isn't passed along if the link is copied
  url.searchParams.delete("r");
  url.searchParams.delete("ref");
  history.replaceState(history.state, "", url.pathname + url.search + url.hash);
}

function getSession() {
  const now = Date.now();
  let s = null;
  try {
    s = JSON.parse(store.getItem(SESS) || "null");
  } catch {}
  if (!s || now - s.last > IDLE_MS) s = { id: uid(), last: now, ms: 0 };
  return s;
}

function init() {
  if (!shouldTrack()) return;
  readLabelFromUrl();
  if (!store.getItem(VID)) store.setItem(VID, uid());

  let session = getSession();
  let visibleSince = document.visibilityState === "visible" ? Date.now() : null;

  const save = () => store.setItem(SESS, JSON.stringify(session));

  // Fold time spent visible into the session total.
  const tick = () => {
    const now = Date.now();
    if (now - session.last > IDLE_MS) {
      session = { id: uid(), last: now, ms: 0 };
      visibleSince = document.visibilityState === "visible" ? now : null;
    }
    if (visibleSince) {
      session.ms += now - visibleSince;
      visibleSince = now;
    }
    session.last = now;
    save();
  };

  const send = (type, beacon = false, path = location.pathname) => {
    tick();
    const body = JSON.stringify({
      type,
      vid: store.getItem(VID),
      sid: session.id,
      label: store.getItem(LABEL) || "",
      path,
      ref: type === "view" ? document.referrer.slice(0, 300) : "",
      ms: Math.round(session.ms),
    });
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    }
  };

  send("view");
  // a Resume.pdf click shows up as a page in the visit, so the admin page can flag it
  document.addEventListener("click", (e) => {
    if (e.target.closest?.(".resume")) send("view", false, RESUME);
  });
  // Astro view transitions: count client-side page changes too.
  document.addEventListener("astro:after-swap", () => send("view"));

  setInterval(() => {
    if (document.visibilityState === "visible") send("ping");
  }, PING_MS);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      send("ping", true);
      visibleSince = null;
    } else {
      // coming back after a long break starts a fresh visit
      if (Date.now() - session.last > IDLE_MS) {
        session = { id: uid(), last: Date.now(), ms: 0 };
        save();
        visibleSince = Date.now();
        send("view");
      } else {
        visibleSince = Date.now();
      }
    }
  });
  window.addEventListener("pagehide", () => send("ping", true));
}

init();
