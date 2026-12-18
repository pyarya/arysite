// One-time: get a Spotify refresh token for /api/now-playing and save it to .dev.vars.
// 1. Put SPOTIFY_CLIENT_ID=… and SPOTIFY_CLIENT_SECRET=… in .dev.vars (gitignored).
// 2. Add http://127.0.0.1:8888/callback as a Redirect URI in the Spotify app's settings.
// 3. node scripts/spotify-auth.mjs, then approve in the browser tab it opens.
import { readFileSync, appendFileSync } from "node:fs";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";

const vars = Object.fromEntries(
  readFileSync(".dev.vars", "utf8").split("\n").map((l) => l.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/)?.slice(1)).filter(Boolean),
);
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = vars;
if (!id || !secret) throw new Error("put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .dev.vars first");
if (vars.SPOTIFY_REFRESH_TOKEN) throw new Error(".dev.vars already has SPOTIFY_REFRESH_TOKEN; delete that line to make a new one");

const redirect = "http://127.0.0.1:8888/callback";
const state = randomUUID();
const auth = new URL("https://accounts.spotify.com/authorize");
auth.search = new URLSearchParams({
  client_id: id,
  response_type: "code",
  redirect_uri: redirect,
  scope: "user-read-currently-playing user-read-recently-played",
  state,
});

const server = createServer(async (req, res) => {
  const q = new URL(req.url, redirect).searchParams;
  if (!req.url.startsWith("/callback")) return res.writeHead(404).end();
  if (q.get("state") !== state || !q.get("code")) {
    res.end("Failed: " + (q.get("error") || "bad state"));
    return server.close();
  }
  const tok = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code: q.get("code"), redirect_uri: redirect }),
  }).then((r) => r.json());
  if (!tok.refresh_token) {
    res.end("Failed: " + (tok.error_description || tok.error));
    console.error("token exchange failed:", tok.error, tok.error_description);
    return server.close();
  }
  appendFileSync(".dev.vars", `\nSPOTIFY_REFRESH_TOKEN=${tok.refresh_token}\n`);
  const me = await fetch("https://api.spotify.com/v1/me", { headers: { authorization: `Bearer ${tok.access_token}` } }).then((r) => r.json());
  res.end("Done! You can close this tab.");
  console.log("Saved SPOTIFY_REFRESH_TOKEN to .dev.vars");
  console.log("Profile:", me.external_urls?.spotify);
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  console.log("Opening Spotify login…");
  execFile("open", [auth.href]);
});
