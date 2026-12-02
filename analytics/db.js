// Shared D1 helpers for the Pages Functions in /functions.
// Tables are created on first use, so the only setup is binding a D1 database as `DB`.

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS visitors (
    id TEXT PRIMARY KEY,
    label TEXT,
    first_seen TEXT NOT NULL,
    last_seen TEXT NOT NULL,
    city TEXT, region TEXT, country TEXT,
    org TEXT,
    user_agent TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS visits (
    id TEXT PRIMARY KEY,
    visitor_id TEXT NOT NULL,
    label TEXT,
    started_at TEXT NOT NULL,
    last_seen TEXT NOT NULL,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    pages TEXT NOT NULL DEFAULT '[]',
    referrer TEXT,
    city TEXT, region TEXT, country TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS visits_visitor ON visits (visitor_id)`,
];

let ready = null;

async function migrate(db) {
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  // older databases: add the network-organization column if it's missing
  const { results } = await db.prepare("PRAGMA table_info(visitors)").all();
  if (!results.some((c) => c.name === "org")) {
    await db.prepare("ALTER TABLE visitors ADD COLUMN org TEXT").run();
  }
}

export function ensureSchema(db) {
  if (!ready) {
    ready = migrate(db).catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}
