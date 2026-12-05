// Stage a deploy-ready copy of out/ for Cloudflare Pages.
//
// Strips the Next.js RSC text siblings (foo.txt, __next.*, foo/__next.*). They
// roughly double the payload and the Pages runtime does not serve them for a
// static export, but on this host every extra megabyte is another chance for the
// connection to be reset mid-upload.
//
// Also refuses to produce a payload with no CSS, so an unstyled site can never
// be published by accident.
//
// Usage: node scripts/stage-deploy.mjs [outDir]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const src = path.resolve(process.argv[2] || path.join(root, "out"));
const dest = path.join(root, ".deploy");

if (!fs.existsSync(path.join(src, "index.html"))) {
  console.error(`index.html not found in ${src} - build first`);
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });

/** True for files the static host does not need. */
function isCruft(rel) {
  const base = path.basename(rel);
  // RSC payload siblings and directory markers produced by the App Router.
  if (base.startsWith("__next.")) return true;
  if (base === "__PAGE__.txt") return true;
  if (rel.split("/").some((seg) => seg.startsWith("__next."))) return true;
  // Plain-text duplicates of HTML pages, except the ones that are real files.
  if (base.endsWith(".txt") && !["robots.txt", "ads.txt"].includes(base)) return true;
  return false;
}

let copied = 0;
let skipped = 0;
let bytes = 0;

function walk(dirAbs, base) {
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const abs = path.join(dirAbs, entry.name);
    const rel = path.relative(base, abs).split(path.sep).join("/");
    if (entry.isDirectory()) {
      walk(abs, base);
      continue;
    }
    if (!entry.isFile()) continue;
    if (isCruft(rel)) {
      skipped++;
      continue;
    }
    const to = path.join(dest, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(abs, to);
    copied++;
    bytes += fs.statSync(abs).size;
  }
}

walk(src, src);

// Never publish a finance site without its stylesheet.
const hasCss = fs
  .readdirSync(path.join(dest, "_next", "static", "chunks"), { withFileTypes: true })
  .some((e) => e.isFile() && e.name.endsWith(".css"));
if (!hasCss) {
  console.error("ABORT: staged payload has no CSS - refusing to publish an unstyled site");
  process.exit(1);
}
if (!fs.existsSync(path.join(dest, "index.html"))) {
  console.error("ABORT: index.html missing from staged payload");
  process.exit(1);
}

console.log(
  `staged: ${copied} files, ${(bytes / 1024 / 1024).toFixed(1)} MB ` +
    `(skipped ${skipped} RSC/duplicate files) -> ${dest}`
);
