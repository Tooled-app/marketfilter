import fs from "fs";
import path from "path";

const file = path.join(process.cwd(), "data", "stories.json");
const stories = JSON.parse(fs.readFileSync(file, "utf8"));

const id = "ai-debt-450bn-2027-funding-gap";
if (stories.some((s) => s.id === id)) {
  console.log("Story already present, aborting.");
  process.exit(1);
}

const body = [
  "On 25 November, Bloomberg reported a JPMorgan forecast that AI-focused companies will issue about $450bn of investment-grade bonds in 2027 to fund capital spending. The bank puts 2026 global high-grade AI issuance at $368bn, so the 2027 figure is roughly 22% larger. In the same forecast, the strategists see AI-related capex nearly doubling to $1.4 trillion next year, then growth slowing sharply in 2028. Three numbers, one forecast. The arithmetic between them is the story.",
  "Set the bond forecast against the capex forecast. If $1.4 trillion of capital spending is funded by $450bn of public high-grade bonds, then public high-grade issuance covers about a third of the bill. The remaining two-thirds has to come from operating cash flow, equity issuance, bank lending or private capital. That is not an anomaly; it is what a buildout looks like when it outgrows the financing channel that historically carried it. But it does mean the AI trade in 2027 is no longer a single credit story. It is at least four, and only one of them is publicly priced.",
  "JPMorgan's North American credit team published the supporting breakdown on 13 November. It splits the supply into two halves of $225bn each: one raised by the hyperscalers themselves, the other through data centre and chip financing structures. The halves carry very different risk. The hyperscaler half is the calmer one, expected to land slightly below the $232bn counted for 2026 largely because Oracle has already covered its remaining funding needs. The larger platforms are expected to keep borrowing heavily for roughly two more years, then return to funding themselves from operating cash flow later in the decade.",
  "All the growth in the forecast therefore comes from the second half, and that is where the estimate stops being an estimate. Data centre and GPU deals had raised just $43bn in 2026 by the time of that note. The forecast asks that market for more than five times as much in a single year, from a standing start, at a moment when rates have already disrupted several transactions. The authors reportedly described their own figure as highly tentative. Part of it may migrate into private placements, high-yield bonds or securitisations rather than the high-grade market. A tentative five-fold increase is not a forecast so much as a statement of what would have to happen.",
  "Now the price. Credit investors are already repricing. As of early November, the spread on 10-year hyperscaler debt had widened about 50 basis points over the year, against roughly 20 basis points for high-quality industrial companies with no AI exposure, according to Bank of America credit analyst Yuri Seliger's figures as reported by Reuters. That gap is the market's estimate of the marginal risk of an AI-linked balance sheet, and it is widening, not settling.",
  "The last ten days gave that repricing a harder edge. CoreWeave's 9.625% notes due 2032 fell as far as 74.9 cents on the dollar on 24 November, their weakest level since they were issued in June, per trading data reported by Investing.com. By the following day, the cost of insuring CoreWeave's debt against default for five years had reached a record 1,314 basis points, well beyond the 1,000 level generally treated as distress. Oracle's five-year credit default swaps were at a record 356 basis points, according to S&P Global Market Intelligence data, and its shares touched a 52-week low that morning. Oracle's $18bn Project Jupiter loan facility was trading near 90 cents after permit delays and a downgrade to BBB-minus.",
  "Those are not abstract numbers. A credit default swap spread above 1,000 basis points is the market saying it expects a meaningful probability of default, not a tail event. CoreWeave's own arithmetic explains why. The company has guided to $37bn-$39bn of capital spending this year against $13bn-$13.3bn of revenue. Its third-quarter net interest expense of $846m was larger than its $709m net loss. It reported a $132.5bn backlog at the end of September, which is a real asset and also a real obligation: converting contracted demand into revenue requires lenders who keep saying yes, at prices that keep working.",
  "This is the point where the financing question becomes an operating question. A backlog is only worth the discount rate applied to the lenders funding its delivery. If the marginal cost of that funding moves from the 8% area to the mid-teens, as the CoreWeave curve now implies for weaker issuers, the economics of the contracted work change even though not a single order has been cancelled.",
  "The strategic question is whether bond buyers can absorb this much AI paper. Ropes & Gray finance partner Chris Poggi told Reuters the industry had been through a year of eager lending to neoclouds and data centre builders, and observed that \"Debt investors' books have become full\". That is a capacity statement, not a valuation one. Investor appetite is not a constant; it is a stock that depletes. When books are full, marginal deals clear wider or do not clear.",
  "There is a counterweight, and it is worth stating clearly. Pimco has argued that spreads on AI bonds may tighten as the data centre boom slows, because slower spending improves free cash flow and reduces the need for external capital. On that view a 2028 deceleration is credit-positive. JPMorgan credit strategist Nathaniel Rosenbaum expects another busy year for AI borrowing but sees a chance that issuance growth crests during 2027. The strategists point to a window around the end of 2027 or the start of 2028 when the market might expect quarterly capital spending to come in roughly flat, and they decline to predict the reaction.",
  "The distribution of outcomes is asymmetrical by position in the chain. Creditors plausibly welcome a plateau: less new paper competing with theirs, and borrowers generating cash instead of absorbing it. Chip investors almost certainly do not, because the semiconductor sales narrative rests on customers ordering successively more. Data centre builders are exposed earliest, because they sit in the half of the forecast with the question mark attached. Neoclouds have the least room for error, because their interest expense is already larger than their net loss.",
  "The European Central Bank made the structural point in its November 2026 Financial Stability Review. Its Box 3 records that free cash flow turned negative for most US hyperscalers in 2026 as capex exceeded operating cash flow. Box 4 notes hyperscalers issued over $200bn in dollar investment-grade bonds this year and now rival financials as the largest issuers in that market. The Review also warns that circular financing makes intrinsic demand hard to gauge. Supervisors are modelling a correction in AI-related assets through non-bank channels and flagging bank spillovers via links to non-banks.",
  "Read alongside the JPMorgan forecast, the ECB's framing is coherent rather than contradictory. A sector moving from self-funding to bond markets moves from equity risk to credit risk, and credit risk gets priced continuously, not in quarters. The 50 basis point spread widening on hyperscaler debt and the 1,314 basis point CDS print at CoreWeave are the same phenomenon at opposite ends of the credit stack.",
  "Three things to watch, in order of information value. First, the spread on the next large AI-linked high-grade deal: if a hyperscaler prints wider than the November curve, the cost of the marginal gigawatt has moved and every 2027 plan needs re-running. Second, whether data centre and GPU issuance in Q1 2027 tracks toward the $225bn figure or materially undershoots; the forecast's credibility is concentrated entirely in that half. Third, December-quarter free cash flow at the hyperscalers, because that is the number that determines how much of the $1.4 trillion has to be borrowed at all.",
  "One thing is already settled. The constraint on the AI buildout in 2027 is not demand, order books or silicon. It is whether the credit market will carry roughly two-thirds of a $1.4 trillion programme at a price the borrowers can still earn a return on. JPMorgan's $450bn estimate is best read not as a prediction of appetite but as a measurement of dependence."
];

const story = {
  id,
  headline: "The $450 Billion Question: JPMorgan's 2027 AI Bond Forecast Has a Gap Built Into It",
  kicker: "Analysis",
  byline: "Mara Quinn",
  published: "2026-11-30",
  tickers: ["NVDA", "ORCL", "CRWV"],
  signal: "financing",
  novelty: 8,
  impact: 8,
  confidence: 7,
  finding:
    "JPMorgan's 25 November forecast of $450bn in AI investment-grade issuance for 2027, against $368bn in 2026, is best read against its own capex call of $1.4 trillion: public high-grade bonds cover about a third of the programme. Half the $450bn is expected from hyperscalers, slightly below 2026 levels. All the growth sits in the data centre and chip half, which raised only $43bn in 2026 and must therefore rise more than five-fold, from an estimate the analysts called highly tentative. Meanwhile hyperscaler spreads have widened roughly 50bp this year against 20bp for non-AI industrials, and CoreWeave's five-year CDS hit a record 1,314bp. The binding constraint on the 2027 buildout is not demand but the price at which credit absorbs two-thirds of it.",
  body,
  analysis:
    "Opinion, clearly flagged: the $450bn number is being reported as a sign of confidence and should be read as a measure of dependence. A sector that could fund itself would not need the forecast. The specific thing to watch is not the total but the split, because the hyperscaler half is a mature borrower printing slightly less than last year while the other half is being asked to grow five-fold in twelve months from a $43bn base. Those are not comparable risks and they should not trade as a single asset class. My view is that the 2028 plateau arrives as a credit event for the weakest cohort rather than a recession in AI: the contracted backlog is real, but a backlog financed at mid-teens spreads is a different asset from one financed at 8%. The hyperscalers will be fine. The question is who is standing between them and the power.",
  implications: [
    "For hyperscalers: watch December-quarter free cash flow. The ECB found free cash flow negative for most US hyperscalers in 2026; the faster that recovers, the less of the $1.4 trillion needs to be borrowed, and the less the 2027 issuance forecast matters.",
    "For the data centre and chip half: Q1 2027 issuance versus the $225bn projection is the only clean test of the forecast. A material undershoot pushes the shortfall into private placements and securitisations, where it becomes less visible rather than smaller.",
    "For neoclouds: CoreWeave's $846m quarterly net interest expense against a $709m net loss is the template. Backlog quality now depends on the lender, not the customer, and covenant terms are the thing to read before the order book.",
    "For credit investors: a 1,314bp CDS spread is a default expectation, not a sentiment reading. The dispersion between hyperscaler paper and buildout paper is the trade, and it is widening.",
    "For anyone buying compute: ask whether the capacity is built and funded, or waiting on a deal that has not priced. Then read what happens to your price if delivery slips."
  ],
  sources: [
    { label: "Bloomberg (via Startup Fortune) - 'JPMorgan sees $450 billion in AI bond sales for 2027 before growth slows' (25 Nov 2026)", url: "https://startupfortune.com/jpmorgan-sees-450-billion-in-ai-bond-sales-for-2027-before-growth-slows/" },
    { label: "Yahoo Finance - 'JPMorgan Sees $450 Billion AI Debt Blitz in 2027 Before Plateau' (25 Nov 2026)", url: "https://finance.yahoo.com/" },
    { label: "MarketScreener - 'JPMorgan Projects $450 Billion in AI High-Grade Debt Issuance for 2027' (25 Nov 2026)", url: "https://www.marketscreener.com/" },
    { label: "Briefs Finance - 'JPMorgan Sees Record $2.1T U.S. IG Bonds in 2027' (13 Nov 2026)", url: "https://www.briefs.co/" },
    { label: "Investing.com - 'Why JPMorgan says 2027 will be a big and strange year in AI Capex' (30 Nov 2026)", url: "https://www.investing.com/news/stock-market-news" },
    { label: "ECB - Financial Stability Review, November 2026 (Box 3 and Box 4), published 18-19 Nov 2026", url: "https://www.ecb.europa.eu/pub/financial-stability/fsr/html/index.en.html" },
    { label: "Reuters - hyperscaler versus non-AI industrial spread widening, BofA (Yuri Seliger) figures, reported Nov 2026", url: "https://www.reuters.com/markets/" },
    { label: "S&P Global Market Intelligence - CoreWeave and Oracle five-year CDS levels, 25 Nov 2026", url: "https://www.spglobal.com/market-intelligence/en" }
  ],
  disclaimer:
    "Not investment advice. For informational purposes only. Original analysis is labelled; all facts are cited to the underlying reporting. Mara Quinn holds no position in any security mentioned."
};

stories.unshift(story);
fs.writeFileSync(file, JSON.stringify(stories, null, 2) + "\n", "utf8");
console.log("Added:", id, "| total stories:", stories.length);
