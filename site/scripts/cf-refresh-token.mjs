// Refresh the wrangler OAuth access token using the stored refresh_token,
// so non-interactive deploys keep working after expiry.
// Reads and writes the wrangler config directly; never prints token values.
import fs from "fs";
import path from "path";
import os from "os";
import { execFileSync } from "child_process";

const tomlPath = path.join(
  os.homedir(),
  "AppData", "Roaming", "xdg.config", ".wrangler", "config", "default.toml"
);
let raw = fs.readFileSync(tomlPath, "utf8");

const get = (key) => {
  const m = new RegExp(`${key}\\s*=\\s*"([^"]+)"`).exec(raw);
  return m ? m[1] : null;
};

const refresh = get("refresh_token");
const expiry = get("expiration_time");
if (!refresh) {
  console.error("No refresh_token in wrangler config.");
  process.exit(1);
}

if (expiry) {
  const ms = new Date(expiry).getTime() - Date.now();
  if (ms > 5 * 60 * 1000) {
    console.log(`Token still valid for ${Math.round(ms / 60000)} min — nothing to do.`);
    process.exit(0);
  }
}

const CLIENT_ID = "54d11594-84e4-41aa-b438-e81b8fa78ee7";
const body = `grant_type=refresh_token&refresh_token=${refresh}&client_id=${CLIENT_ID}`;
const bodyFile = path.join(os.tmpdir(), `cf-refresh-${Date.now()}.txt`);
fs.writeFileSync(bodyFile, body, "utf8");

let res;
try {
  res = execFileSync(
    "curl.exe",
    [
      "-s", "-S", "-m", "60",
      "-X", "POST",
      "-H", "Content-Type: application/x-www-form-urlencoded",
      "--data-binary", `@${bodyFile}`,
      "https://dash.cloudflare.com/oauth2/token",
    ],
    { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 }
  );
} finally {
  fs.rmSync(bodyFile, { force: true });
}

let json;
try {
  json = JSON.parse(res);
} catch {
  console.error("Unparseable response from token endpoint:", res.slice(0, 200));
  process.exit(1);
}

if (!json.access_token) {
  console.error("Refresh failed:", json.error || JSON.stringify(json).slice(0, 200));
  process.exit(1);
}

// Patch the config in place.
raw = raw.replace(/oauth_token\s*=\s*"[^"]*"/, `oauth_token = "${json.access_token}"`);
if (json.refresh_token) {
  raw = raw.replace(/refresh_token\s*=\s*"[^"]*"/, `refresh_token = "${json.refresh_token}"`);
}
if (json.expires_in) {
  const exp = new Date(Date.now() + (json.expires_in - 60) * 1000).toISOString();
  if (/expiration_time\s*=\s*"[^"]*"/.test(raw)) {
    raw = raw.replace(/expiration_time\s*=\s*"[^"]*"/, `expiration_time = "${exp}"`);
  } else {
    raw = raw.replace(/oauth_token\s*=\s*"[^"]*"/, (m) => `${m}\nexpiration_time = "${exp}"`);
  }
  console.log(`Refreshed. New expiry: ${exp}`);
}

fs.writeFileSync(tomlPath, raw, "utf8");
console.log("Wrangler config updated.");
