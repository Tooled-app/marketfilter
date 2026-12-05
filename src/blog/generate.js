// Momentum blog generator for marketfilter.biz
//
// Produces data/blog.json from data/prices.json (real Yahoo OHLCV) plus the
// news and filings already on the site. Every figure in a post is copied from
// prices.json - there is no free-text generation step, so a post cannot invent
// a price, a return or a signal.
//
// Usage: node src/blog/generate.js
//   or:  node src/blog/generate.js --backfill 7   (one post per trading day
//        available in the price history for the last N days)

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..', '..');
const DATA_DIR = path.join(ROOT, 'site', 'data');
const OUT_FILE = path.join(DATA_DIR, 'blog.json');

const read = (f) => {
  const p = path.join(DATA_DIR, f);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
};

const prices = read('prices.json');
if (!prices || !Array.isArray(prices.universe) || !prices.universe.length) {
  console.error('No prices.json (or it is empty) - run src/ingest/prices.js first');
  process.exit(1);
}

const news = read('news.json') || [];
const stories = read('stories.json') || [];
const filings = read('filings.json') || [];

const PICKS = 5;

// ---- helpers ----

const money = (n) =>
  n == null ? '-' : `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const pct = (n, withSign = true) => {
  if (n == null) return '-';
  const s = `${Math.abs(n).toFixed(2)}%`;
  if (!withSign) return s;
  return n >= 0 ? `+${s}` : `-${s}`;
};

const big = (n) => {
  if (n == null) return '-';
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}bn`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}m`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return String(n);
};

/** ISO date for the bar the prices were struck from. */
function barDate(u) {
  if (!u.lastBar) return new Date(prices.generatedAt).toISOString().slice(0, 10);
  return new Date(u.lastBar * 1000).toISOString().slice(0, 10);
}

function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

/** News items mentioning this ticker (or its company name) in the last 7 days. */
function relatedNews(symbol, name) {
  const needle = symbol.toLowerCase();
  const nameParts = name.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const cutoff = Date.now() - 7 * 86400000;
  return news
    .filter((n) => {
      const t = new Date(n.pubDate).getTime();
      if (isNaN(t) || t < cutoff) return false;
      const hay = `${n.title || ''} ${n.desc || ''}`.toLowerCase();
      return hay.includes(needle) || nameParts.some((p) => hay.includes(p));
    })
    .slice(0, 3);
}

/** Recent SEC filings for this ticker from filings.json. */
function relatedFilings(symbol) {
  const out = [];
  for (const c of filings) {
    if (c.ticker !== symbol) continue;
    for (const f of c.filings || []) out.push(f);
  }
  return out.slice(0, 3);
}

/** Recent investigations that name this ticker. */
function relatedStories(symbol) {
  return stories
    .filter((s) => (s.tickers || []).includes(symbol))
    .slice(0, 2)
    .map((s) => ({ headline: s.headline, id: s.id }));
}

/**
 * Build the per-ticker narrative from the computed signals. This is a
 * deterministic transformation of prices.json, not a language-model summary -
 * which is why it can be trusted to stay in step with the numbers above it.
 */
function commentary(u) {
  const bits = [];

  const above = [];
  if (u.sma20 != null && u.price > u.sma20) above.push('20-day');
  if (u.sma50 != null && u.price > u.sma50) above.push('50-day');
  if (u.sma200 != null && u.price > u.sma200) above.push('200-day');

  if (above.length === 3) {
    bits.push(`It is trading above all three of its main moving averages (${above.join(', ')}), which is the textbook trend structure momentum screens look for.`);
  } else if (above.length === 1 || above.length === 2) {
    bits.push(`It sits above its ${above.join(' and ')} average${above.length > 1 ? 's' : ''} but not the full set, so the trend is intact rather than established.`);
  } else {
    bits.push('It is below its main moving averages, so this is a relative-strength story rather than a trend-following one.');
  }

  if (u.ret1m != null && u.ret3m != null) {
    bits.push(`Over the past month it is ${u.ret1m >= 0 ? 'up' : 'down'} ${Math.abs(u.ret1m).toFixed(1)}% and over three months ${u.ret3m >= 0 ? 'up' : 'down'} ${Math.abs(u.ret3m).toFixed(1)}%.`);
  }

  if (u.high52 != null && u.price != null) {
    const off = ((u.high52 - u.price) / u.high52) * 100;
    if (off < 3) bits.push(`At ${money(u.price)} it is within ${off.toFixed(1)}% of its 52-week high of ${money(u.high52)} - leadership tends to stay near highs.`);
    else if (off > 30) bits.push(`It is ${off.toFixed(0)}% below its 52-week high of ${money(u.high52)}, which is why it scores lower despite other signals.`);
    else bits.push(`It is ${off.toFixed(1)}% off its 52-week high of ${money(u.high52)}.`);
  }

  if (u.avgVol20) {
    bits.push(`Average volume over 20 sessions is about ${big(u.avgVol20)} shares.`);
  }

  return bits.join(' ');
}

function buildPost(dateIso) {
  const picks = prices.universe.slice(0, PICKS);
  const symbols = picks.map((p) => p.symbol);

  const sections = picks.map((u, i) => ({
    rank: i + 1,
    symbol: u.symbol,
    name: u.name,
    exchange: u.exchange,
    price: u.price,
    previousClose: u.previousClose,
    changePct: u.changePct,
    score: u.score,
    signals: u.signals,
    spark: u.spark,
    sma20: u.sma20,
    sma50: u.sma50,
    sma200: u.sma200,
    high52: u.high52,
    low52: u.low52,
    ret1m: u.ret1m,
    ret3m: u.ret3m,
    ret6m: u.ret6m,
    ret12m: u.ret12m,
    avgVol20: u.avgVol20,
    commentary: commentary(u),
    news: relatedNews(u.symbol, u.name).map((n) => ({
      title: n.title,
      link: n.link,
      source: n.source,
      pubDate: n.pubDate,
    })),
    filings: relatedFilings(u.symbol).map((f) => ({ form: f.form, filed: f.filed, items: f.items })),
    stories: relatedStories(u.symbol),
  }));

  // Short market-context line, again entirely from real data.
  const up = prices.universe.filter((u) => (u.changePct ?? 0) > 0).length;
  const down = prices.universe.filter((u) => (u.changePct ?? 0) < 0).length;
  const best = [...prices.universe].sort((a, b) => (b.changePct ?? -99) - (a.changePct ?? -99))[0];
  const worst = [...prices.universe].sort((a, b) => (a.changePct ?? 99) - (b.changePct ?? 99))[0];

  const intro =
    `Of the ${prices.universe.length} names this screen tracks, ${up} closed higher and ${down} lower. ` +
    `${best.symbol} was the strongest at ${pct(best.changePct)}, ${worst.symbol} the weakest at ${pct(worst.changePct)}. ` +
    `The five below are what the screen surfaced, ranked by momentum score - a mechanical composite of trend position, ` +
    `relative strength, volume confirmation and proximity to the 52-week high.`;

  return {
    slug: `momentum-picks-${dateIso}`,
    date: dateIso,
    title: `Momentum Picks: ${symbols.join(', ')}`,
    kicker: "Daily Screen",
    summary:
      `Five names the momentum screen surfaced for ${longDate(dateIso)}: ` +
      symbols.join(', ') +
      `. Ranked by trend structure, relative strength and volume.`,
    symbols,
    sections,
    intro,
    method:
      'Scores are a 0-100 composite: 12 points above the 20-day average, 16 above the 50-day, 18 above the 200-day, ' +
      '8 for the 20-day sitting above the 50-day and 8 for the 50-day above the 200-day, up to 10 for one-month ' +
      'relative strength, 8 for three-month, 6 for volume 1.5x its 20-day average, and 6 for trading within 3% of the ' +
      '52-week high. Prices and averages are daily closes from Yahoo Finance.',
    disclaimer:
      'This is a demonstration of how the screen scores momentum using public price data. It is not investment advice, ' +
      'not a recommendation to buy or sell any security, and takes no account of your circumstances. Past performance ' +
      'does not predict future returns.',
    generatedAt: prices.generatedAt,
  };
}

// ---- main ----

const barDates = [...new Set(prices.universe.map(barDate))].sort().reverse();
const latest = barDates[0];

const backfillArg = process.argv.indexOf('--backfill');
const existingRaw = read('blog.json');
// blog.json is written as { generatedAt, count, posts }. Guard against both
// shapes so a re-run after a schema change does not crash.
const existing = Array.isArray(existingRaw)
  ? existingRaw
  : Array.isArray(existingRaw?.posts)
    ? existingRaw.posts
    : [];
const bySlug = new Map(existing.map((p) => [p.slug, p]));

const datesToWrite = [latest];
if (backfillArg !== -1) {
  const n = Number(process.argv[backfillArg + 1]) || 3;
  // Only dates we have bars for; the price payload is one snapshot, so additional
  // historical posts are only meaningful when lastBar genuinely differs.
  for (const d of barDates.slice(0, n)) if (!datesToWrite.includes(d)) datesToWrite.push(d);
}

for (const d of datesToWrite) {
  const post = buildPost(d);
  bySlug.set(post.slug, post);
  console.log(`  ${post.slug}  (${post.sections.length} picks: ${post.symbols.join(', ')})`);
}

const posts = [...bySlug.values()].sort((a, b) => (a.date < b.date ? 1 : -1));

fs.writeFileSync(
  OUT_FILE,
  JSON.stringify({ generatedAt: new Date().toISOString(), count: posts.length, posts }, null, 2)
);

console.log(`\nWrote ${OUT_FILE} - ${posts.length} post(s)`);
