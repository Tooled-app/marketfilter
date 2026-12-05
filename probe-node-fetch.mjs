// Probe whether Node's fetch() is the failing path vs Invoke-WebRequest.
const hosts = {
  bbc: 'https://feeds.bbci.co.uk/news/business/rss.xml',
  investing: 'https://www.investing.com/rss/news.rss',
  marketwatch: 'https://feeds.content.dowjones.io/public/rss/mw_topstories',
  guardian: 'https://www.theguardian.com/business/economics/rss',
  ft: 'https://www.ft.com/rss/home',
  seekingalpha: 'https://seekingalpha.com/market_currents.xml',
  benzinga: 'https://www.benzinga.com/feed',
  yahoo: 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=%5EGSPC,%5EIXIC,%5EDJI&region=US&lang=en-US',
  zerohedge: 'https://feeds.feedburner.com/zerohedge/feed',
  wsj: 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml',
  fortune: 'https://fortune.com/feed/',
  investingeuro: 'https://www.investing.com/rss/news_25.rss',
};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) MarketFilter/0.1';

let ok = 0, fail = 0;
for (const [k, u] of Object.entries(hosts)) {
  try {
    const res = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
    if (res.ok) { ok++; } else { fail++; console.log(`FAIL ${k}: HTTP ${res.status}`); }
  } catch (e) {
    fail++;
    const code = e?.cause?.code || e?.name || e?.message;
    console.log(`ERR  ${k}: ${typeof code === 'string' ? code : e.message}`);
  }
  await new Promise((r) => setTimeout(r, 200));
}
console.log(`Node fetch probe: OK=${ok} FAIL=${fail}`);
