import fs from "fs";
import path from "path";

const file = path.join(process.cwd(), "data", "stories.json");
const stories = JSON.parse(fs.readFileSync(file, "utf8"));

const id = "project-saturn-gpu-collateral-covenant";
if (stories.some((s) => s.id === id)) {
  console.log("Story already present, aborting.");
  process.exit(1);
}

const body = [
  "On 20 November the Financial Times reported that lenders behind SpaceX's 'Project Saturn' financing asked for safeguards preventing Nvidia chips pledged as collateral from being launched into orbit. It is not yet established whether that restriction made it into the signed documents. Two things follow from that, and only one of them is about SpaceX.",
  "Saturn is a $43bn debt package assembled to buy Nvidia hardware, of which more than $30bn was sold to large investors. Its centrepiece is a $25bn bond backed by five-year lease payments on Nvidia systems that the FT identified as Vera Rubin units, a detail not independently confirmed. Bloomberg reported pricing at roughly 8.3%. Moody's rated the structure A3, KBRA A-minus. The chip acquisition is held through a special-purpose vehicle rather than on SpaceX's balance sheet, so the corporate credit rating is untouched by the debt. Tom's Hardware describes the arrangement as a five-year triple-net, hell-or-high-water finance lease: SpaceX pays whether the hardware breaks, obsolesces, or the project never earns a dollar, and it carries the operating costs.",
  "That is a very lender-friendly instrument. It is also the point. The covenant debate is what happens when a lender looks at an asset and cannot answer a simple question: where is it?",
  "Start with Nvidia's own numbers, because they set the tone for everything downstream. Revenue for the quarter ended 25 October 2026 was $115.8bn, up 103% year on year and 20% sequentially. Data Center revenue was $107.6bn, up 110%. GAAP gross margin was 74.8%. Operating income was $77.5bn, more than double the prior year. The fourth-quarter guide is $130bn, plus or minus 3%, with no Data Center compute revenue assumed from China. Gross margin guidance steps down to 71.0-72.0%.",
  "Then the stock. NVDA closed at $141.70 on Wednesday, down 8.80% on the day, against a Friday close of $125.53 before Jensen Huang was reinstated as CEO on Monday 23 November. The board put him back 12 days after he resigned over 'personal behavior inconsistent with the company's code of conduct'; the same release said the board's investigation into reporting that he was the target of a foreign intelligence effort continues 'to conclusion', and added a National Security and Export Control Committee and a search for a chief compliance officer reporting to a board committee. Reuters reported on 20 November that Nvidia's accounting is a focus of a US SEC investigation.",
  "So the sequence is: record quarter, then leadership restored mid-investigation, then a roughly 30% two-day bounce, then an 8.8% reversal inside a week. The Nasdaq Composite closed Wednesday at 22,733.17, down 4.21%. The S&P 500 was at 6,996.67, down 2.84%. The Dow at 49,260.15, down 1.52%.",
  "That divergence is informative. A cash-generative company with a 74.8% gross margin does not need anyone's balance sheet but its own. A company financing $43bn of hardware through an SPV it does not consolidate is telling you something about how the next tranche of the buildout gets paid for.",
  "Nvidia's Note 10 disclosures, as reviewed by SemiAnalysis, put commitments and guarantees at $530bn in the quarter ended 26 July 2026, up from $184bn the prior quarter. Supply and capacity commitments were about $279bn of that, up from $119bn, with 96% falling due by fiscal 2029. Maximum gross exposure under guarantees was $108.5bn, most of it a lease guarantee of up to $105bn over 20 years for SB Energy's Ohio campus, leased to an OpenAI affiliate. AI cloud agreements totalled $36bn, including take-or-pay capacity commitments, with identified minimums of about $21.1bn for Firmus, $4.2bn for SharonAI and $2.2bn for GMI. Nvidia also disclosed roughly $20bn in data-centre leases it expects to be reassigned. SemiAnalysis estimates the structures support cluster agreements of about 6.5GW.",
  "None of that is fraud. It is what a supplier does when its customers cannot self-fund. It is also the mechanism by which one company's revenue line and another company's financing line become the same number viewed from different angles.",
  "The European Central Bank made the same point in its November 2026 Financial Stability Review, published 18-19 November. Its Box 3 records that free cash flow turned negative for most US hyperscalers in 2026 as AI capex exceeded operating cash flow, and that they are increasingly turning to external equity and debt. Box 4 notes hyperscalers issued over $200bn in dollar investment-grade bonds this year alone and now rival financials as the largest issuers in that market. The Review forecasts cumulative US big-tech capex of about $5.5tn by 2030, with AI investment needs above 3% of US GDP annually between 2025 and 2032. Its own summary language is blunt: circular financing is making intrinsic demand hard to gauge, and AI financing remains opaque due to interlinked ownership structures and mutual purchasing and finance commitments inflating future revenues.",
  "The ECB put a number on the wider exposure that circulated as '$4 trillion'. Treat that figure as an ECB-side estimate of AI-linked commitments and exposures, not as an audited total. The direction is what matters: supervisors in Frankfurt are now modelling a correction in AI-related assets through non-bank channels, and stating explicitly that banks could face spillovers via their links to non-banks even if direct exposure is immaterial.",
  "Return to the orbit clause. Asset-backed lending rests on four assumptions: the lender can locate the asset, seize it, resell it, and do so before the asset loses value. A terrestrial GPU rack satisfies all four. It can be inventoried, secured, and moved through established secondary channels. Orbital hardware satisfies none of them cleanly. Recovery would require tracking, de-orbit capability, and jurisdiction nobody has tested, against a resale market that depreciates with every new generation - which, on Nvidia's cadence, is roughly annually.",
  "SpaceX has said the Saturn chips are for terrestrial data centres, and Moody's report states they will be deployed in US facilities. The lenders' concern was that this assurance might not be in the signed instrument.",
  "This is the first time in the AI buildout that a financing document has had to address where the collateral physically is. That is a maturity marker, not a scandal. Aircraft leasing solved this decades ago with registration, inspection rights and repossession treaties. GPUs have no equivalent framework, no registry of title, and a residual-value curve that depends on a product roadmap published by the same company that guaranteed the lease.",
  "Three things to watch, in order of signal value. First, the SEC's accounting inquiry at Nvidia: it concerns the largest company in the trade and the disclosures that underpin $530bn of commitments. An inquiry is not a finding, but an inquiry at Nvidia is a different order of event from one at a smaller issuer, because every vendor-financing structure in the sector is benchmarked to Nvidia's disclosure practice. Second, hyperscaler free cash flow in the December quarter: negative FCF at scale is what converts an equity story into a credit story, and credit stories get covenants. Third, the pricing on the next lease-backed deal. Saturn cleared at roughly 8.3% with an A3/A-minus rating and an investment-grade issuer behind it. If comparable structures clear wider, or need a physical-location covenant without a rating consequence, the cost of the marginal gigawatt has changed.",
  "The demand side of this trade has been remarkably durable. Nvidia's quarter and guidance do not describe a slowdown. What has changed in November 2026 is that the financing side has started writing down its own assumptions in public. Lenders are now asking where the asset is. The next question is what it is worth when the company that built it is also the company guaranteeing you can sell it.",
  "The numbers are not yet telling a bearish story. They are telling a more specific one: the AI boom has moved from a period where growth was the constraint to a period where the constraint is the balance sheet that funds the growth, and the paperwork is only now catching up."
];

const story = {
  id,
  headline: "The Collateral Problem: Lenders Just Discovered That a GPU They Cannot Reach Is Not Collateral",
  kicker: "Analysis",
  byline: "Mara Quinn",
  published: "2026-11-25",
  tickers: ["NVDA", "SPCX"],
  signal: "regulatory",
  novelty: 8,
  impact: 8,
  confidence: 7,
  finding:
    "The Project Saturn lenders' reported request to stop Nvidia chips being launched into orbit is the first time an AI financing document has had to specify where the collateral physically sits. The clause itself is minor and may not be in the signed papers. The question behind it is not: with Nvidia carrying $530bn of commitments and guarantees, most US hyperscalers at negative free cash flow in 2026 and $43bn of hardware leased through an unconsolidated SPV, the binding constraint in the AI buildout has shifted from demand to the balance sheet that funds it. Nvidia's $115.8bn quarter does not contradict that - it is what the structure looks like from the vendor's side.",
  body,
  analysis:
    "Opinion, clearly flagged: the Saturn clause is the least alarming thing in this piece and the most useful. It shows lenders pricing an operational fact they had previously ignored. What the rest of the market has not yet priced is the same question in a duller form. Not 'can I repossess a GPU from low Earth orbit' - that will likely be resolved in a side letter - but 'what is the recovery value of a five-year-old rack in a market where the lessor is also the guarantor'. On a 74.8% gross margin and a $130bn quarterly guide, Nvidia's earnings are not the issue. The issue is that the same company now guarantees, supplies and sets the obsolescence curve for hardware that others are borrowing $43bn against.",
  implications: [
    "For Nvidia: the earnings are not in dispute, the disclosure is. Every vendor-financing structure in the sector is benchmarked to Nvidia's Note 10 commitments, so an SEC accounting inquiry there is a sector-wide event rather than a single-name risk.",
    "For hyperscalers: watch December-quarter free cash flow. The ECB's finding that FCF turned negative for most US hyperscalers in 2026 is the mechanism that turns an equity story into a credit story - and credit stories get covenants.",
    "For lease-backed AI debt: the next comparable deal's spread and covenant terms are the real test. Saturn cleared near 8.3% with A3/A-minus ratings; wider pricing with a physical-location covenant would reprice the marginal gigawatt.",
    "For investors: collateral quality is now a diligence item. A GPU's resale value depends on a roadmap published by the same company guaranteeing the lease, which is a circularity no aircraft lessor ever had to underwrite."
  ],
  sources: [
    { label: "Tom's Hardware - 'Lenders back SpaceX's $43 billion Nvidia GPU deal but worry the collateral could end up in orbit' (22 Nov 2026)", url: "https://www.tomshardware.com/tech-industry/data-centers/lenders-back-spacexs-usd43-billion-nvidia-gpu-deal-but-worry-the-collateral-could-end-up-in-orbit-making-it-impossible-to-reclaim-if-musk-defaults-five-year-hell-or-high-water-lease-may-lack-a-written-earth-only-guarantee" },
    { label: "Yahoo Finance - 'SpaceX Lenders Reportedly Sought to Keep Nvidia Chips Earthbound' (20 Nov 2026)", url: "https://finance.yahoo.com/technology/ai/articles/spacex-lenders-reportedly-sought-keep-184700255.html" },
    { label: "Yahoo Finance - 'SpaceX Lenders Seek Restrictions on Moving Nvidia AI Chips Into Orbit, FT Reports' (20 Nov 2026)", url: "https://finance.yahoo.com/technology/ai/articles/spacex-lenders-seek-restrictions-moving-105900964.html" },
    { label: "NVIDIA - 'NVIDIA Announces Financial Results for Third Quarter Fiscal 2027' (17 Nov 2026)", url: "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027" },
    { label: "Dataconomy - 'Nvidia's off-balance-sheet guarantees surge to $530 billion' (13 Nov 2026)", url: "https://www.dataconomy.com/2026/11/nvidias-off-balance-sheet-guarantees-surge-to-530-billion/" },
    { label: "European Central Bank - Financial Stability Review, November 2026 (Box 3: The debt financing of AI; Box 4: Big tech in the euro bond market)", url: "https://www.ecb.europa.eu/press/financial-stability-publications/fsr/html/ecb.fsr202611~e03b919d36.en.html" },
    { label: "24/7 Wall St. - 'Nvidia's Board Just Sent Shareholders a Message by Bringing Jensen Huang Back Before Its Investigation Ends' (23 Nov 2026)", url: "https://247wallst.com/investing/2026/11/23/nvidias-board-just-sent-shareholders-a-message-by-bringing-jensen-huang-back-before-its-investigation-ends/" },
    { label: "Reuters - 'EXCLUSIVE: Nvidia's accounting is a focus of US SEC investigation, sources say' (20 Nov 2026)", url: "https://www.reuters.com/technology/nvidias-accounting-is-focus-us-sec-investigation-sources-say-2026-11-20/" },
    { label: "Yahoo Finance market data - index and equity closing prices, 25 Nov 2026", url: "https://finance.yahoo.com/quote/NVDA/" }
  ],
  disclaimer:
    "Not investment advice. For informational purposes only. Original analysis is labelled; all facts are cited to the underlying reporting. Mara Quinn holds no position in any security mentioned."
};

stories.unshift(story);
fs.writeFileSync(file, JSON.stringify(stories, null, 2), "utf8");
console.log(`stories.json: ${stories.length} stories; added ${id}`);
