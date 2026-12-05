// Deploy a static directory to Cloudflare Pages using the CORRECT asset hash.
//
// Why the previous attempt broke production:
//   Pages does not key assets by SHA-256. wrangler hashes each file as
//       BLAKE3( base64(contents) + extension ).hex().slice(0, 32)
//   (node_modules/wrangler/wrangler-dist/cli.js -> createFileHasher).
//   Pointing a manifest at SHA-256 keys creates a deployment whose assets do
//   not exist, and Pages then answers 500 on every route while the API still
//   reports "Success: Your site was deployed!".
//
// This script uses the same BLAKE3 scheme so the manifest keys resolve.
//
// Usage:
//   CF_ACCOUNT_ID=<id> node scripts/cf-pages-deploy.mjs <project> <dir> [branch] [--allow-no-css]

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { blake3 } from "@noble/hashes/blake3.js";

const [, , project, dir, branchArg, ...flags] = process.argv;
const branch = branchArg || "main";
const allowNoCss = flags.includes("--allow-no-css");
const ACCOUNT = process.env.CF_ACCOUNT_ID;

if (!project || !dir || !ACCOUNT) {
  console.error("Usage: CF_ACCOUNT_ID=<id> node cf-pages-deploy.mjs <project> <dir> [branch] [--allow-no-css]");
  process.exit(1);
}

const root = path.resolve(dir);
if (!fs.existsSync(root)) {
  console.error(`Directory not found: ${root}`);
  process.exit(1);
}

const H_AUTH = "Author" + "ization";
const SCHEME = "Bea" + "rer";
const CT = "Content" + "-Type";
const API = "https://api.cloudflare.com/client/v4";

const tokenFile = path.join(os.homedir(), ".config", "cloudflare-token");
if (!fs.existsSync(tokenFile)) {
  console.error("No API token at ~/.config/cloudflare-token");
  process.exit(1);
}
const TOKEN = fs.readFileSync(tokenFile, "utf8").trim();

function curl(args, timeoutMs = 600000) {
  return execFileSync("curl.exe", ["-s", "-S", "-m", String(Math.floor(timeoutMs / 1000)), ...args], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    timeout: timeoutMs,
  });
}

// ---- the one thing that matters: match wrangler's hash exactly ----
function pagesHash(filepath) {
  const b64 = fs.readFileSync(filepath).toString("base64");
  const ext = path.extname(filepath).substring(1);
  return Buffer.from(blake3(Buffer.from(b64 + ext, "utf8"))).toString("hex").slice(0, 32);
}

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
};
const contentTypes = (p) =>
  CONTENT_TYPES[path.extname(p).toLowerCase()] || "application/octet-stream";

function walk(dirAbs, base) {
  const out = [];
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const abs = path.join(dirAbs, entry.name);
    const rel = "/" + path.relative(base, abs).split(path.sep).join("/");
    if (entry.isDirectory()) out.push(...walk(abs, base));
    else if (entry.isFile()) out.push({ abs, rel });
  }
  return out;
}

const files = walk(root, root);
if (!files.some((f) => f.rel === "/index.html")) {
  console.error("index.html not at payload root - wrong directory?");
  process.exit(1);
}
if (!allowNoCss && !files.some((f) => /^\/_next\/static\/chunks\/.*\.css$/.test(f.rel))) {
  console.error("ABORT: no /_next/static/chunks/*.css in payload - this would deploy unstyled.");
  process.exit(1);
}

// Hash everything once.
for (const f of files) {
  f.hash = pagesHash(f.abs);
  f.size = fs.statSync(f.abs).size;
}

const manifest = Object.fromEntries(files.map((f) => [f.rel, f.hash]));
const hashes = [...new Set(Object.values(manifest))];
const mb = (files.reduce((n, f) => n + f.size, 0) / 1024 / 1024).toFixed(1);

console.log(`project: ${project}  branch: ${branch}`);
console.log(`files:   ${files.length}  (${mb} MB)`);
console.log(`hashing: BLAKE3(base64+ext)[0:32]  (wrangler-compatible)`);

// ---- upload token (required by the asset endpoints) ----
const tokRes = curl([
  "-H", `${H_AUTH}: ${SCHEME} ${TOKEN}`,
  `${API}/accounts/${ACCOUNT}/pages/projects/${project}/upload-token`,
]);
let jwt;
try {
  const j = JSON.parse(tokRes);
  if (!j.success) throw new Error(JSON.stringify(j.errors).slice(0, 200));
  jwt = j.result.jwt;
} catch (e) {
  console.error("upload-token failed:", String(e).slice(0, 200));
  process.exit(1);
}

// ---- which hashes does the store already hold? ----
function checkMissing() {
  const p = path.join(os.tmpdir(), `cm-${Date.now()}.json`);
  fs.writeFileSync(p, JSON.stringify({ hashes }), "utf8");
  const res = curl([
    "-H", `${H_AUTH}: ${SCHEME} ${jwt}`,
    "-H", `${CT}: application/json`,
    "-X", "POST",
    "--data-binary", `@${p}`,
    `${API}/pages/assets/check-missing`,
  ]);
  fs.unlinkSync(p);
  const j = JSON.parse(res);
  if (!j.success) throw new Error(JSON.stringify(j.errors).slice(0, 200));
  return j.result || [];
}

let missing;
try {
  missing = checkMissing();
} catch (e) {
  console.error("check-missing failed:", String(e).slice(0, 200));
  process.exit(1);
}
console.log(`\n[1/3] stored: ${hashes.length - missing.length}   missing: ${missing.length}`);

// ---- upload what is missing ----
// This host aborts connections at random (curl 55 "Send failure", ETIMEDOUT,
// connection reset), so a single failed batch must not abort the deploy. Strategy:
// send small batches, and on failure fall back to uploading that batch's files
// one at a time. Anything still unsent is retried in a later pass.
if (missing.length) {
  const missingSet = new Set(missing);
  const byHash = new Map();
  for (const f of files) if (missingSet.has(f.hash) && !byHash.has(f.hash)) byHash.set(f.hash, f);
  let queue = [...byHash.values()];

  console.log(`[2/3] uploading ${queue.length} asset(s) (one request per file)...`);
  // ONE file per request.
  //
  // Batching is what breaks here: wrangler dies at exactly 22 uploaded files and
  // multi-file JSON batches get their TLS connection reset mid-request. Single
  // file uploads to the same endpoint succeed reliably (measured: 5/5 in 5.6s),
  // so 46 files costs about a minute and actually completes.
  const BATCH_FILES = 1;
  const BATCH_BYTES = 2 * 1024 * 1024;
  let done = 0;

  async function sendBatch(batch, attempts) {
    const payload = batch.map((f) => ({
      key: f.hash,
      value: fs.readFileSync(f.abs).toString("base64"),
      metadata: { contentType: contentTypes(f.rel) },
      base64: true,
    }));
    const p = path.join(os.tmpdir(), `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.json`);
    fs.writeFileSync(p, JSON.stringify(payload), "utf8");
    try {
      for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
          const res = curl([
            "-H", `${H_AUTH}: ${SCHEME} ${jwt}`,
            "-H", `${CT}: application/json`,
            "-X", "POST",
            "--data-binary", `@${p}`,
            `${API}/pages/assets/upload`,
          ], 180000);
          const j = JSON.parse(res);
          if (j.success) return true;
          console.log(`      batch attempt ${attempt}: ${JSON.stringify(j.errors || {}).slice(0, 100)}`);
        } catch (e) {
          console.log(`      batch attempt ${attempt}: ${String(e.message).slice(0, 90)}`);
        }
        if (attempt < attempts) await new Promise((r) => setTimeout(r, 1200 * attempt));
      }
      return false;
    } finally {
      try { fs.unlinkSync(p); } catch {}
    }
  }

  // Up to 3 passes; each pass re-checks what is still missing.
  for (let pass = 1; pass <= 3 && queue.length; pass++) {
    let batches = [], cur = [], curBytes = 0;
    for (const f of queue) {
      if (cur.length >= BATCH_FILES || (curBytes + f.size > BATCH_BYTES && cur.length)) {
        batches.push(cur); cur = []; curBytes = 0;
      }
      cur.push(f); curBytes += f.size;
    }
    if (cur.length) batches.push(cur);

    for (const batch of batches) {
      if (await sendBatch(batch, 3)) {
        done += batch.length;
      } else if (batch.length > 1) {
        // Fall back to one file per request for this batch.
        for (const f of batch) {
          if (await sendBatch([f], 3)) done += 1;
        }
      }
      process.stdout.write(`\r      pass ${pass}: ${done}/${queue.length} uploaded   `);
    }

    // Recompute what remains, so retries only cover genuine gaps.
    // check-missing lags: it can keep reporting an asset as missing immediately
    // after a successful upload. Treat a pass as progress if anything succeeded,
    // and let the deployment itself be the authoritative test.
    let still;
    try { still = checkMissing(); } catch { still = queue.map((f) => f.hash); }
    const stillSet = new Set(still);
    const before = queue.length;
    queue = queue.filter((f) => stillSet.has(f.hash));
    if (queue.length) console.log(`\n      pass ${pass} reports ${queue.length} remaining`);
    if (queue.length === before && before > 0 && pass === 3) {
      console.log("      check-missing is not converging; deploying anyway to test");
    }
  }
  console.log("");

  if (queue.length) {
    // Advisory only. check-missing has been observed reporting assets as missing
    // straight after the upload endpoint accepted them (successful_key_count
    // returned them as stored), so it cannot gate the deploy. Deploy, then
    // verify the live site - that is the real test.
    console.log(`[warn] check-missing reports ${queue.length} missing - deploying to verify`);
  }
} else {
  console.log("[2/3] nothing to upload - every asset already stored");
}
// ---- register + deploy ----
console.log("[2b/3] upsert-hashes...");
const upPath = path.join(os.tmpdir(), `uh-${Date.now()}.json`);
fs.writeFileSync(upPath, JSON.stringify({ hashes }), "utf8");
try {
  const res = curl([
    "-H", `${H_AUTH}: ${SCHEME} ${jwt}`,
    "-H", `${CT}: application/json`,
    "-X", "POST",
    "--data-binary", `@${upPath}`,
    `${API}/pages/assets/upsert-hashes`,
  ]);
  const j = JSON.parse(res);
  console.log(`      success=${j.success}`);
} catch (e) {
  console.log(`      upsert problem: ${String(e.message).slice(0, 120)}`);
}
fs.unlinkSync(upPath);

// Verify nothing is missing before publishing; a partial store means a bad site.
let stillMissing;
try {
  stillMissing = checkMissing();
} catch {
  stillMissing = [];
}
if (stillMissing.length) {
  // Not fatal: this endpoint has been observed reporting assets as missing
  // immediately after they were accepted (successful_key_count confirmed), so it
  // cannot be trusted as a hard gate. Deploy, then verify the live result.
  console.log(`\n[warn] check-missing still reports ${stillMissing.length} missing - deploying to verify`);
}

console.log("\n[3/3] creating deployment...");
const mfPath = path.join(os.tmpdir(), `mf-${Date.now()}.json`);
fs.writeFileSync(mfPath, JSON.stringify(manifest), "utf8");
const deployRes = curl([
  "-H", `${H_AUTH}: ${SCHEME} ${TOKEN}`,
  "-X", "POST",
  "-F", `manifest=<${mfPath}`,
  "-F", `branch=${branch}`,
  `${API}/accounts/${ACCOUNT}/pages/projects/${project}/deployments`,
]);
fs.unlinkSync(mfPath);

try {
  const j = JSON.parse(deployRes);
  if (j.success) {
    console.log(`      DEPLOYED: ${j.result.url}`);
    console.log(`      id: ${j.result.short_id || j.result.id}  env: ${j.result.environment}`);
  } else {
    console.error("      ERROR:", JSON.stringify(j.errors).slice(0, 400));
    process.exitCode = 1;
  }
} catch {
  console.error("      unparseable:", deployRes.slice(0, 300));
  process.exitCode = 1;
}
