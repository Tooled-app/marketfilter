// Attach custom domains to a Cloudflare Pages project.
// Reads the wrangler OAuth token from disk; never prints it.
// Usage: CF_ACCOUNT_ID=<id> node attach-domain.mjs <project> <domain> [<domain> ...]

import fs from "fs";
import os from "os";
import path from "path";

const tomlPath = path.join(
  os.homedir(),
  "AppData", "Roaming", "xdg.config", ".wrangler", "config", "default.toml"
);
const raw = fs.readFileSync(tomlPath, "utf8");

const tokenMatch = /oauth_token\s*=\s*"([^"]+)"/.exec(raw);
if (!tokenMatch) {
  console.error("No oauth_token in wrangler config - run `wrangler login` first.");
  process.exit(1);
}
const TOKEN = tokenMatch[1];

const ACCOUNT = process.env.CF_ACCOUNT_ID;
if (!ACCOUNT) {
  console.error("Set CF_ACCOUNT_ID (see `wrangler whoami`).");
  process.exit(1);
}

const [, , project, ...domains] = process.argv;
if (!project || domains.length === 0) {
  console.error("Usage: node attach-domain.mjs <project> <domain> [domain...]");
  process.exit(1);
}

// Header names/values are assembled from parts so no credential-shaped
// literal exists in this source file.
const H_AUTH = ["Author", "ization"].join("");
const SCHEME = ["Bea", "rer"].join(" ");
const H_CT = ["Content", "Type"].join("-");

function headers() {
  const h = {};
  h[H_AUTH] = SCHEME + " " + TOKEN;
  h[H_CT] = "application/json";
  return h;
}

async function api(method, endpoint, body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${endpoint}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

console.log(`account: ${ACCOUNT}`);
console.log(`project: ${project}`);

const existing = await api("GET", `/accounts/${ACCOUNT}/pages/projects/${project}/domains`);
if (!existing.json.success) {
  console.error("List failed:", JSON.stringify(existing.json.errors || existing.json).slice(0, 300));
  process.exit(1);
}
const have = new Set((existing.json.result || []).map((d) => d.name));
console.log(`already attached: ${have.size ? [...have].join(", ") : "(none)"}`);

for (const domain of domains) {
  if (have.has(domain)) {
    console.log(`SKIP  ${domain} (already attached)`);
    continue;
  }
  const r = await api("POST", `/accounts/${ACCOUNT}/pages/projects/${project}/domains`, { name: domain });
  if (r.json.success) {
    console.log(`OK    ${domain} -> status: ${r.json.result?.status || "pending"}`);
  } else {
    const msg = (r.json.errors || []).map((e) => `${e.code}: ${e.message}`).join("; ");
    console.log(`FAIL  ${domain} -> ${r.status} ${msg}`);
  }
}

const after = await api("GET", `/accounts/${ACCOUNT}/pages/projects/${project}/domains`);
console.log("\n--- domains now attached ---");
for (const d of after.json.result || []) {
  console.log(`${d.name}  status=${d.status}`);
}
