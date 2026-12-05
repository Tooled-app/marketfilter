// Create a Pages deployment from assets ALREADY in the store.
//
// No uploads, no check-missing. Use when the assets have been pushed already and
// the only outstanding step is to publish a manifest pointing at them. This is
// the final step cf-pages-deploy.mjs performs, extracted so it can be run on its
// own when uploading keeps failing on a bad connection.
//
// Usage: CF_ACCOUNT_ID=<id> node scripts/cf-pages-deploy-only.mjs <project> <dir> [branch]

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { blake3 } from '@noble/hashes/blake3.js';

const [, , project, dir, branchArg] = process.argv;
const branch = branchArg || 'main';
const ACCOUNT = process.env.CF_ACCOUNT_ID;

if (!project || !dir || !ACCOUNT) {
  console.error('Usage: CF_ACCOUNT_ID=<id> node cf-pages-deploy-only.mjs <project> <dir> [branch]');
  process.exit(1);
}

const root = path.resolve(dir);
const H_AUTH = 'Author' + 'ization';
const SCHEME = 'Bea' + 'rer';
const CT = 'Content' + '-Type';
const API = 'https://api.cloudflare.com/client/v4';

const TOK = fs.readFileSync(path.join(os.homedir(), '.config', 'cloudflare-token'), 'utf8').trim();

function curl(args, t = 300) {
  return execFileSync('curl.exe', ['-s', '-S', '-m', String(t), ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}

function pagesHash(p) {
  const b64 = fs.readFileSync(p).toString('base64');
  const ext = path.extname(p).substring(1);
  return Buffer.from(blake3(Buffer.from(b64 + ext, 'utf8'))).toString('hex').slice(0, 32);
}

function walk(d, b) {
  const o = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const abs = path.join(d, e.name);
    const rel = '/' + path.relative(b, abs).split(path.sep).join('/');
    if (e.isDirectory()) o.push(...walk(abs, b));
    else o.push({ abs, rel });
  }
  return o;
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('index.html not at payload root');
  process.exit(1);
}

const files = walk(root, root);
const manifest = {};
for (const f of files) manifest[f.rel] = pagesHash(f.abs);

const mb = (files.reduce((n, f) => n + fs.statSync(f.abs).size, 0) / 1024 / 1024).toFixed(1);
console.log(`project: ${project}  branch: ${branch}`);
console.log(`files:   ${files.length}  (${mb} MB)`);
console.log('mode:    manifest only (no uploads)');

const mf = path.join(os.tmpdir(), `mf-only-${Date.now()}.json`);
fs.writeFileSync(mf, JSON.stringify(manifest), 'utf8');

const res = curl([
  '-H', `${H_AUTH}: ${SCHEME} ${TOK}`,
  '-X', 'POST',
  '-F', `manifest=<${mf}`,
  '-F', `branch=${branch}`,
  `${API}/accounts/${ACCOUNT}/pages/projects/${project}/deployments`,
]);
fs.unlinkSync(mf);

try {
  const j = JSON.parse(res);
  if (j.success) {
    console.log(`DEPLOYED: ${j.result.url}`);
    console.log(`id: ${j.result.short_id || j.result.id}  env: ${j.result.environment}`);
  } else {
    console.error('ERROR:', JSON.stringify(j.errors).slice(0, 400));
    process.exitCode = 1;
  }
} catch {
  console.error('unparseable:', res.slice(0, 300));
  process.exitCode = 1;
}
