// Market Filter price + momentum ingest.
//
// Replaces the previously hardcoded ticker block and the Math.random()
// sparklines on the homepage. Every number the site renders must trace back to
// this file.
//
// Source: Yahoo Finance chart API (public, no key). Stooq is bot-walled from
// this host; Yahoo responds normally.
//
// Output: site/data/prices.json
//   {
//     generatedAt: ISO,
//     universe: [ { symbol, name, price, changePct, ... , score, signals[] } ],
//     bySymbol: { NVDA: {...}, ... }
//   }
//
// Usage: node src/ingest/prices.js

import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first'); // host DNS prefers NAT64 IPv6; node stalls on it

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', '..', 'site', 'data');
const OUT_FILE = path.join(DATA_DIR, 'prices.json');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) MarketFilter/0.1';

// Tracked universe. Kept deliberately small and legible: this is the set the
// homepage shows and the daily blog screens.
const UNIVERSE = [
  ['NVDA', 'NVIDIA Corp'],
  ['AAPL', 'Apple Inc'],
  ['MSFT', 'Microsoft'],
  ['GOOGL', 'Alphabet'],
  ['AMZN', 'Amazon'],
  ['META', 'Meta Platforms'],
  ['TSLA', 'Tesla'],
  ['JPM', 'JPMorgan Chase'],
  ['BAC', 'Bank of America'],
  ['XOM', 'Exxon Mobil'],
  ['AMD', 'Advanced Micro Devices'],
  ['AVGO', 'Broadcom'],
  ['NFLX', 'Netflix'],
  ['CRM', 'Salesforce'],
  ['ORCL', 'Oracle'],
  ['MU', 'Micron Technology'],
  ['CRWV', 'CoreWeave'],
  ['PLTR', 'Palantir'],
  ['COIN', 'Coinbase'],
  ['SMCI', 'Super Micro'],
];

const MAX_RETRIES = 3;

async function fetchJson(url) {
  let lastErr;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      lastErr = e;
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

function mean(xs) {
  if (!xs.length) return null;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

// Simple moving average of the last n closes (closes[0] is oldest).
function sma(closes, n) {
  if (closes.length < n) return null;
  return mean(closes.slice(-n));
}

function pctChange(a, b) {
  if (a == null || b == null || b === 0) return null;
  return ((a - b) / b) * 100;
}

async function fetchSeries(symbol) {
  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}` +
    `?range=1y&interval=1d&includePrePost=false`;
  const j = await fetchJson(url);
  const r = j?.chart?.result?.[0];
  if (!r) throw new Error('no result');

  const meta = r.meta || {};
  const ts = r.timestamp || [];
  const q = r.indicators?.quote?.[0] || {};
  const closesRaw = q.close || [];
  const volsRaw = q.volume || [];

  // Pair timestamps with closes, dropping nulls (holidays / partial bars).
  const bars = [];
  for (let i = 0; i < closesRaw.length; i++) {
    const c = closesRaw[i];
    if (c == null || !Number.isFinite(c)) continue;
    bars.push({ t: ts[i], c, v: Number.isFinite(volsRaw?.[i]) ? volsRaw[i] : 0 });
  }
  if (bars.length < 30) throw new Error(`only ${bars.length} bars`);

  return {
    symbol,
    currency: meta.currency || 'USD',
    exchange: meta.fullExchangeName || meta.exchangeName || '',
    regularMarketPrice: meta.regularMarketPrice ?? bars[bars.length - 1].c,
    // Previous SESSION close, i.e. the prior bar. NOT meta.chartPreviousClose:
    // that is the close before the chart range starts (a year back with
    // range=1y), so using it here yields a 12-month return mislabelled as a
    // one-day change.
    previousClose: bars.length >= 2 ? bars[bars.length - 2].c : meta.chartPreviousClose ?? null,
    bars,
  };
}

// Momentum score, 0-100. Deliberately mechanical and explainable: every point
// comes from a named, testable condition so the blog can cite the reasons.
function scoreAndSignals(s) {
  const closes = s.bars.map((b) => b.c);
  const vols = s.bars.map((b) => b.v);
  const last = closes[closes.length - 1];

  const sma20 = sma(closes, 20);
  const sma50 = sma(closes, 50);
  const sma200 = sma(closes, 200);
  const avgVol20 = mean(vols.slice(-20));
  const lastVol = vols[vols.length - 1];

  const high52 = Math.max(...closes.slice(-252));
  const low52 = Math.min(...closes.slice(-252));

  const ret1m = pctChange(last, closes[closes.length - 21] ?? null);
  const ret3m = pctChange(last, closes[closes.length - 63] ?? null);
  const ret6m = pctChange(last, closes[closes.length - 126] ?? null);
  const ret12m = pctChange(last, closes[0]);

  let score = 0;
  const signals = [];

  if (sma20 != null && last > sma20) { score += 12; signals.push('above 20-day average'); }
  if (sma50 != null && last > sma50) { score += 16; signals.push('above 50-day average'); }
  if (sma200 != null && last > sma200) { score += 18; signals.push('above 200-day average'); }

  // Trend alignment: the short averages stacked above the long ones.
  if (sma20 != null && sma50 != null && sma20 > sma50) { score += 8; signals.push('20-day above 50-day'); }
  if (sma50 != null && sma200 != null && sma50 > sma200) { score += 8; signals.push('50-day above 200-day'); }

  // Relative strength over the intermediate windows that momentum screens use.
  if (ret1m != null) {
    if (ret1m > 10) { score += 10; signals.push(`up ${ret1m.toFixed(1)}% over a month`); }
    else if (ret1m > 3) { score += 6; signals.push(`up ${ret1m.toFixed(1)}% over a month`); }
    else if (ret1m < -10) { score -= 8; signals.push(`down ${Math.abs(ret1m).toFixed(1)}% over a month`); }
  }
  if (ret3m != null && ret3m > 15) { score += 8; signals.push(`up ${ret3m.toFixed(1)}% over three months`); }

  // Volume confirmation: a move on above-average volume is the one that counts.
  if (avgVol20 > 0 && lastVol > avgVol20 * 1.5) {
    score += 6;
    signals.push(`${(lastVol / avgVol20).toFixed(1)}x average volume`);
  }

  // Proximity to the 52-week high: leadership tends to stay near highs.
  if (high52 > 0) {
    const offHigh = ((high52 - last) / high52) * 100;
    if (offHigh < 3) { score += 6; signals.push('within 3% of its 52-week high'); }
    else if (offHigh > 30) { score -= 6; signals.push(`${offHigh.toFixed(0)}% below its 52-week high`); }
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  // Real sparkline: last 20 closes normalised to a 0-28 viewBox.
  const tail = closes.slice(-20);
  const lo = Math.min(...tail);
  const hi = Math.max(...tail);
  const span = hi - lo || 1;
  const spark = tail
    .map((c, i) => `${(i * (100 / (tail.length - 1))).toFixed(1)},${(26 - ((c - lo) / span) * 24).toFixed(2)}`)
    .join(' ');

  return {
    price: last,
    sma20, sma50, sma200,
    high52, low52,
    avgVol20,
    lastVol,
    ret1m, ret3m, ret6m, ret12m,
    score,
    signals,
    spark,
  };
}

async function main() {
  console.log('Market Filter price ingest - Yahoo Finance chart API');

  fs.mkdirSync(DATA_DIR, { recursive: true });

  const universe = [];
  const failed = [];

  for (const [symbol, name] of UNIVERSE) {
    try {
      const series = await fetchSeries(symbol);
      const m = scoreAndSignals(series);
      const prev = series.previousClose ?? series.bars[series.bars.length - 2]?.c ?? null;
      const changePct = m.price != null && prev ? ((m.price - prev) / prev) * 100 : null;

      universe.push({
        symbol,
        name,
        exchange: series.exchange,
        currency: series.currency,
        price: Number(m.price.toFixed(2)),
        previousClose: prev != null ? Number(prev.toFixed(2)) : null,
        changePct: changePct != null ? Number(changePct.toFixed(2)) : null,
        score: m.score,
        signals: m.signals,
        spark: m.spark,
        sma20: m.sma20 != null ? Number(m.sma20.toFixed(2)) : null,
        sma50: m.sma50 != null ? Number(m.sma50.toFixed(2)) : null,
        sma200: m.sma200 != null ? Number(m.sma200.toFixed(2)) : null,
        high52: Number(m.high52.toFixed(2)),
        low52: Number(m.low52.toFixed(2)),
        avgVol20: Math.round(m.avgVol20),
        ret1m: m.ret1m != null ? Number(m.ret1m.toFixed(2)) : null,
        ret3m: m.ret3m != null ? Number(m.ret3m.toFixed(2)) : null,
        ret6m: m.ret6m != null ? Number(m.ret6m.toFixed(2)) : null,
        ret12m: m.ret12m != null ? Number(m.ret12m.toFixed(2)) : null,
        bars: series.bars.length,
        lastBar: series.bars[series.bars.length - 1].t,
      });
      console.log(`  ${symbol.padEnd(6)} ${m.price.toFixed(2).padStart(9)}  score ${String(m.score).padStart(3)}  ${series.bars.length} bars`);
      await new Promise((r) => setTimeout(r, 250)); // be polite to the endpoint
    } catch (e) {
      failed.push({ symbol, error: e.message });
      console.log(`  ${symbol.padEnd(6)} FAILED: ${e.message}`);
    }
  }

  if (!universe.length) {
    console.error('No symbols fetched - refusing to overwrite prices.json');
    process.exit(1);
  }

  // ---- merge guard ----
  // This host drops concurrent fetches at random (10 of 20 failed in one run,
  // all 20 succeeded seconds later). A partial run must never shrink the file:
  // carry forward the previous entry for any symbol that failed, marked stale so
  // the site can show its real age rather than silently serving old numbers as
  // fresh.
  let carried = 0;
  if (failed.length) {
    let prev = null;
    try {
      prev = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
    } catch {
      prev = null;
    }
    if (prev && prev.bySymbol) {
      for (const f of failed) {
        const old = prev.bySymbol[f.symbol];
        if (!old) continue;
        universe.push({ ...old, stale: true });
        carried++;
      }
    }
  }

  // Ranked by momentum score, then by 1-month relative strength.
  universe.sort((a, b) => b.score - a.score || (b.ret1m ?? -999) - (a.ret1m ?? -999));

  const bySymbol = Object.fromEntries(universe.map((u) => [u.symbol, u]));

  const payload = {
    generatedAt: new Date().toISOString(),
    source: 'Yahoo Finance chart API',
    fetched: universe.length,
    failed,
    universe,
    bySymbol,
    picks: universe.slice(0, 5).map((u) => u.symbol),
  };

  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2));
  console.log(
    `\nWrote ${OUT_FILE} - ${universe.length} symbols, ${failed.length} failed, top 5: ${payload.picks.join(', ')}`
  );
}

main().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});
