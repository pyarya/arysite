# Visitor analytics

Self-hosted on Cloudflare Pages: no third-party trackers.

- `src/scripts/analytics.js`: runs on every page. Gives each browser an anonymous id, times how long the tab is visible, and posts to `/api/track`.
- `functions/api/track.js`: stores visitors and visits in a D1 database, with approximate location from Cloudflare (city, region, country). Bots and headless browsers are ignored.
- `functions/admin.js`: the dashboard at `/admin`, behind a password.

The dashboard shows, for each visitor: **user** (tracked-link name or anonymous), **visits**, **first / last visited**, **location**, and **total / average visit length**. Click a row to see each visit and the pages viewed.

## Tracked links (the "User" column)

A public site can't know who someone is, so names come from tracked links. On `/admin`, type a name (e.g. `jane-shopify`), copy the link (`https://<site>/projects?r=jane-shopify`) and send it. That browser shows up as `jane-shopify` on this and every later visit. The `?r=` is removed from the address bar, so it isn't passed along if they copy the URL.

A visit ends after 30 minutes of inactivity. Opening `/admin` marks your own browser as "don't count".

## One-time setup (Cloudflare dashboard)

1. **Create the database:** Storage & Databases → D1 → Create, named `arysite-analytics`. Tables are created automatically on the first request.
2. **Bind it:** Workers & Pages → your Pages project → Settings → Bindings → Add → D1 database. Variable name `DB`, database `arysite-analytics`.
3. **Set a password:** Settings → Variables and secrets → Add, with type *Secret*, name `ADMIN_PASSWORD` and a value of your choice.
4. (Optional) `ANALYTICS_TZ` sets the timezone for displayed times (default `America/Edmonton`).
5. Redeploy (push a commit, or Deployments → Retry). Visit `/admin` and log in with any username plus that password.

Until steps 1–3 are done, the site works normally: `/api/track` does nothing and `/admin` explains what's missing.

## Local testing

```bash
npm run build
echo 'ADMIN_PASSWORD=test' > .dev.vars
npx wrangler pages dev dist --d1 DB=local
```

Tracking skips `localhost` unless the URL contains `?aa_debug`, e.g. `http://127.0.0.1:8788/projects?r=me&aa_debug`.
