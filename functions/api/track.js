// POST /api/track — records a page view or a time-on-site ping.
import { ensureSchema } from "../../analytics/db.js";

const ID = /^[a-z0-9-]{8,64}$/i;
const BOT = /bot|crawl|spider|slurp|headless|preview|lighthouse|facebookexternalhit|embedly|monitor/i;
const MAX_VISIT_MS = 6 * 60 * 60 * 1000;
const MAX_PAGES = 200; // distinct pages kept per visit, so one id can't grow a row forever

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const noContent = () => new Response(null, { status: 204 });

export async function onRequestPost({ request, env }) {
  if (!env.DB) return noContent(); // analytics not configured yet; never break the site

  const ua = request.headers.get("user-agent") || "";
  if (BOT.test(ua)) return noContent();

  if (Number(request.headers.get("content-length")) > 8192) return new Response("too large", { status: 413 });

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }

  const { vid, sid } = body || {};
  if (![vid, sid].every((id) => typeof id === "string" && ID.test(id))) return new Response("bad id", { status: 400 });

  const type = body.type === "view" ? "view" : "ping";
  const label = clip(body.label, 60).trim() || null;
  const path = clip(body.path, 200) || "/";
  const ref = clip(body.ref, 300) || null;
  const ms = Math.max(0, Math.min(Number(body.ms) || 0, MAX_VISIT_MS));

  const cf = request.cf || {};
  const city = cf.city || null;
  const region = cf.region || null;
  const country = cf.country || null;
  const org = clip(cf.asOrganization, 120) || null; // who owns the visitor's network, e.g. a company or ISP
  const now = new Date().toISOString();

  const db = env.DB;
  await ensureSchema(db);

  const stmts = [
    db
      .prepare(
        `INSERT INTO visitors (id, label, first_seen, last_seen, city, region, country, user_agent, org)
         VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7, ?8)
         ON CONFLICT(id) DO UPDATE SET
           label = COALESCE(?2, visitors.label),
           last_seen = ?3,
           city = COALESCE(?4, visitors.city),
           region = COALESCE(?5, visitors.region),
           country = COALESCE(?6, visitors.country),
           user_agent = ?7,
           org = COALESCE(?8, visitors.org)`,
      )
      .bind(vid, label, now, city, region, country, clip(ua, 300), org),
    db
      .prepare(
        `INSERT INTO visits (id, visitor_id, label, started_at, last_seen, duration_ms, pages, referrer, city, region, country)
         VALUES (?1, ?2, ?3, ?4, ?4, ?5, json_array(?6), ?7, ?8, ?9, ?10)
         ON CONFLICT(id) DO UPDATE SET
           last_seen = ?4,
           label = COALESCE(?3, visits.label),
           duration_ms = MAX(visits.duration_ms, ?5),
           pages = CASE
             WHEN ?11 = 'view' AND json_array_length(visits.pages) < ${MAX_PAGES} AND NOT EXISTS (SELECT 1 FROM json_each(visits.pages) WHERE value = ?6)
             THEN json_insert(visits.pages, '$[#]', ?6)
             ELSE visits.pages END
         WHERE visits.visitor_id = ?2`,
      )
      .bind(sid, vid, label, now, ms, path, ref, city, region, country, type),
  ];
  await db.batch(stmts);
  return noContent();
}

export function onRequest() {
  return new Response("method not allowed", { status: 405, headers: { allow: "POST" } });
}
