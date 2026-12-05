// Emit a small quote file the client fetches after paint.
//
// Why: the ticker tape lives in the shared Header, so when prices were imported
// into it every one of the ~121 prerendered pages embedded them. Each daily run
// therefore rewrote the whole 7.8 MB output, and a deploy had to re-upload every
// file - which failed repeatedly on this host's flaky connection.
//
// Serving quotes as a tiny JSON payload means a daily publish only changes:
//   - this file            (~2 KB)
//   - the new blog post
//   - index.html
// so the upload stays small enough to complete reliably.
//
// Usage: node scripts/build-quotes.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const pricesPath = path.join(root, "data", "prices.json");
const publicDir = path.join(root, "public");
const outPath = path.join(publicDir, "quotes.json");

if (!fs.existsSync(pricesPath)) {
  console.error("data/prices.json missing - run src/ingest/prices.js first");
  process.exit(1);
}

const prices = JSON.parse(fs.readFileSync(pricesPath, "utf8"));
const universe = Array.isArray(prices.universe) ? prices.universe : [];

if (!universe.length) {
  console.error("prices.json has no universe - refusing to write empty quotes");
  process.exit(1);
}

// Only what the tape actually renders: symbol, price, change, and the sparkline
// path. Keeping the payload tight means the client fetch is trivial.
const quotes = universe.map((u) => ({
  s: u.symbol,
  p: u.price,
  c: u.changePct,
  k: u.spark,
}));

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(
  outPath,
  JSON.stringify({ generatedAt: prices.generatedAt, quotes }),
  "utf8"
);

const bytes = fs.statSync(outPath).size;
console.log(`quotes.json: ${quotes.length} quotes, ${(bytes / 1024).toFixed(1)}KB`);
