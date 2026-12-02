# Visitor analytics

Self-hosted on Cloudflare Pages: no third-party trackers.

- `src/scripts/analytics.js`: runs on every page. Gives each browser an anonymous id, times how long the tab is visible, and posts to `/api/track`.
- `functions/api/track.js`: stores visitors and visits in a D1 database, with approximate location from Cloudflare (city, region, country). Bots and headless browsers are ignored.
- `functions/admin.js`: the dashboard at `/admin`, behind a login page.

The dashboard shows, for each visitor: **user**, **visits**, **first / last visited**, **location**, and **total / average visit length**. Click a row to see each visit and the pages viewed.

## One link for everyone (the "User" column)

Share the plain link, `https://<site>/projects`. Cloudflare reports which organization owns each visitor's network, and the dashboard names visitors from it:

- On a company or university network: **Person from Shopify**, **Person from University of Alberta**
- On home wifi, mobile data, a VPN or iCloud Private Relay, the network is just an internet provider (Telus, Rogers, …), so it falls back to the city: **Person from Toronto**. The provider is still shown underneath.

The provider list is the `ISP` pattern in `functions/admin.js`. Add to it if a provider shows up as a "company".

**Optional named links:** to tell two people at the same company apart, `/admin` can make a link like `/projects?r=jane-shopify`. That browser then shows as `jane-shopify` on every visit. The `?r=` is removed from the address bar so it isn't passed along.

A visit ends after 30 minutes of inactivity. Opening `/admin` marks your own browser as "don't count".

## One-time setup (Cloudflare dashboard)

1. **Create the database:** Storage & Databases → D1 → Create, named `arysite-analytics`. Tables are created automatically on the first request.
2. **Bind it:** Workers & Pages → your Pages project → Settings → Bindings → Add → D1 database. Variable name `DB`, database `arysite-analytics`.
3. **Set a password:** Settings → Variables and secrets → Add, with type *Secret*, name `ADMIN_PASSWORD` and a value of your choice.
4. (Optional) `ANALYTICS_TZ` sets the timezone for displayed times (default `America/Edmonton`).
5. Redeploy (push a commit, or Deployments → Retry). Visit `/admin` and log in with that password. You stay logged in for 7 days on that browser (use "log out" on a shared computer). Changing the password logs out every session.

Until steps 1–3 are done, the site works normally: `/api/track` does nothing and `/admin` explains what's missing.

## Local testing

```bash
npm run build
echo 'ADMIN_PASSWORD=test' > .dev.vars
npx wrangler pages dev dist --d1 DB=local
```

Tracking skips `localhost` unless the URL contains `?aa_debug`, e.g. `http://127.0.0.1:8788/projects?r=me&aa_debug`.
