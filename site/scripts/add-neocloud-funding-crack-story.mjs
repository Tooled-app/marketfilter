import fs from "fs";
import path from "path";

const file = path.join(process.cwd(), "data", "stories.json");
const stories = JSON.parse(fs.readFileSync(file, "utf8"));

const id = "neocloud-financing-crack-nscale-december-2026";
if (stories.some((s) => s.id === id)) {
  console.log("Story already present, aborting.");
  process.exit(1);
}

const body = [
  "On 10 December, Nscale began what it calls a managed ramp-down at its Monarch Compute Campus in Mason County, West Virginia. Bloomberg, Reuters, the Financial Times and the Times all reported the same cause: the British AI cloud company could not close project financing. Construction paused in stages, according to local station WSAZ, and West Virginia Public Broadcasting reported the site work halted entirely. The company expects to resume once financing completes, which it puts in the first quarter of 2027.",

  "What makes the pause worth more than a paragraph is the size of the contract sitting on top of it. In August, Nscale signed agreements with Anthropic potentially worth $44.6bn across four deployment phases built on Nvidia Vera Rubin NVL72 systems. That is one of the largest publicly acknowledged compute contracts in the sector, and it did not prevent the concrete from stopping. Nscale's 12 November SEC registration statement disclosed that the payments are contingent on satisfying delivery and service availability requirements, that Anthropic retains termination rights for failures to meet delivery, and - the line that matters - that Nscale had not yet obtained binding financing commitments for the infrastructure needed to fulfil the agreements.",

  "That is the distinction the market has spent two years eliding. Contracted future revenue is not secured project financing. A signed $44.6bn agreement is a reason a lender should lend. It is not a lender.",

  "The scale of the gap is now measurable. CoreWeave, Nebius and IREN together generated $4.87bn of revenue in the September 2026 quarter and spent $21.63bn on capital assets, a combined capital expenditure to revenue ratio of 4.4x and negative free cash flow of $19.40bn in three months. The dispersion inside that number is the useful part. CoreWeave produced roughly 75% of the group's revenue but only 44% of its capex, at 2.6x revenue. Nebius spent 7.4x revenue. IREN spent 21.4x revenue on $230m of quarterly sales, with free cash flow of negative $4.36bn.",

  "None of that is fraud, and none of it is hidden. It is what the second tier of an infrastructure buildout looks like when it is funded ahead of revenue. The question is not whether these companies have customers. They do. The question is whether the capital markets will keep funding the interval between contract signature and first invoice.",

  "On 7 December, Bloomberg Intelligence cut its neocloud spending forecast by roughly 40%, a reduction reported in the region of $500bn to $515bn across the forecast horizon. Two days later, in its delayed quarterly report filed 9 December, Nvidia added a risk factor stating that its neocloud partners \"have experienced, and may continue to experience, delays or changes in planned capital raising and challenges securing land and power or completing data center infrastructure on schedule,\" and that \"adverse market conditions could further constrain their access to capital or delay these projects.\" Nvidia, which invested $2bn in CoreWeave in January and is a shareholder or partner in all three of the listed neoclouds, wrote the risk down in its own filing.",

  "The market's response was specific rather than general. NVIDIA was essentially unchanged on the disclosure. CoreWeave, Nebius and IREN each fell around 3% on 10 December. Caterpillar fell close to 6-7% as Nscale's pause fed through to the equipment order book, and Dell slipped on its $132bn AI backlog exposure, per Reuters. IREN is down 63% year to date; CoreWeave is down 37%; Nebius, despite a 34% slide over the past month, remains up 16%. That pattern is the tell. The risk is not being repriced at the chipmaker. It is being repriced at the borrowers and at the suppliers who booked revenue against their orders.",

  "Then there is the cost of the money itself. The Federal Reserve raised rates by a 12-0 vote on 9 December to a 4.00-4.25% target range. US CPI for November printed at 3.7% annual on 10 December. CoreWeave's quarterly net interest expense rose from $310m in the September 2025 quarter to $846m in the September 2026 quarter, an increase of 173%, consuming the equivalent of 23.1% of revenue, with management guiding fourth-quarter interest expense to $1.05bn-$1.15bn. When the refi window and the delivery schedule move in opposite directions, the intermediate layer is where the strain lands.",

  "To be fair to the borrowers, the financing is being arranged. CoreWeave announced initiatives on 7 December expected to raise more than $9.5bn - a $3bn equity offering involving Jane Street and a $4.3bn delayed-draw term loan - and expects over $10.5bn of customer prepayments and deposits in the three months after its November earnings. Management believes that covers remaining parent-level financing needs through 2027. Nebius reported $7.4bn of cash at the end of September against 2027 capex guidance of $40bn-$45bn on revenue guidance of $12bn-$13bn, and expects customer prepayments and asset-backed borrowing to cover 75-85% of that spend. These are real plans with real counterparties. They are also plans that depend on a market that has just been told by the chip supplier that its ability to lend is a risk factor.",

  "The hyperscaler side of the story is genuinely different, and the distinction has to be held. Stifel projects hyperscaler capex reaching about $1.1 trillion in 2027; other estimates run to $1.17 trillion, and Dell'Oro recorded data-centre capex up 95% year on year in the third quarter of 2026 as investment broadened beyond the largest buyers. Microsoft, Amazon, Alphabet and Meta can fund this from operating cash flow and their own balance sheets, however much their free cash flow has compressed. When a hyperscaler pauses a campus, it is a scheduling decision. When Nscale pauses one, it is a financing event. The two are being priced as the same asset class and they are not.",

  "That is the specific thing worth watching into the first quarter of 2027. Nscale has said it expects to close financing in Q1. If it does, the pause reads as a timing problem and the neocloud cohort keeps its option on the buildout. If it does not, or if it closes at a materially wider spread than the June-to-October range, the market has found the price at which contracted revenue stops being collateral. Elon Musk's assessment, reported by Business Insider, that there is \"little hope\" for neoclouds is an opinion offered by an interested party. The Q1 financing print is evidence.",

  "One more asymmetry deserves a line. The same 10 December session that marked neoclouds down 3% marked Caterpillar down 6-7%. The equipment supplier moved twice as much as the borrower. That is what happens when the market decides the bottleneck has moved from chips to the funded construction of buildings: the further you sit from the balance sheet that can wait, the more of the adjustment you absorb. The AI trade has been traded for two years as a demand story. This week it started being traded as a funding story, and the difference is visible in who moved and by how much."
];

const story = {
  id,
  headline: "A $44.6 Billion Anthropic Contract Did Not Stop the Concrete: What Nscale's Pause Actually Priced",
  kicker: "Analysis",
  byline: "Mara Quinn",
  published: "2026-12-14",
  tickers: ["NVDA", "CRWV", "NBIS", "IREN", "DELL", "CAT"],
  signal: "credit",
  novelty: 7,
  impact: 8,
  confidence: 7,
  finding:
    "Nscale's staged pause at its $69bn West Virginia campus on 10 December was the first time a neocloud stopped building against a contract that size - $44.6bn with Anthropic - and the reason was disclosed in its own November SEC filing: no binding financing commitments for the infrastructure. Bloomberg Intelligence cut neocloud spending forecasts by roughly 40% two days earlier, and Nvidia added a neocloud funding risk factor to its 9 December 10-Q. CoreWeave, Nebius and IREN burned $19.4bn of free cash flow in a single quarter at 4.4x capex-to-revenue. Hyperscaler capex, projected near $1.1-1.17 trillion in 2027, is a separate and better-funded story. The market has begun pricing the two as one asset class. They are not.",
  body,
  analysis:
    "Opinion, clearly flagged: the Nscale pause is not a crack in AI demand. It is the first clean price signal on AI construction financing, and it says the binding constraint has moved from customers to lenders. A $44.6bn Anthropic contract is an exceptional commercial asset and it still could not get a building finished, because contracts pay after delivery and lenders pay before it. The most informative number this week is not the 40% forecast cut or the 3% moves in neocloud equity. It is that Nvidia's own filing now lists its customers' ability to raise capital as a risk to Nvidia, while Nvidia's shares barely moved. The chipmaker has already been separated from the financing risk in the market's mind. The equipment suppliers and the leveraged operators have not. My view is that the Q1 2027 Nscale financing is the single most informative datapoint of the next three months: if it clears near the range the cohort funded at in the autumn, this was a scheduling problem; if it clears wide or not at all, the sector has discovered the price at which contracted revenue stops functioning as collateral, and every neocloud backlog is marked against it.",
  implications: [
    "For neoclouds: signed contracts are not financing. Nscale's own SEC filing disclosed no binding commitments behind a $44.6bn agreement - read the financing status of a backlog before the backlog itself.",
    "For CoreWeave, Nebius and IREN: the dispersion is the story. CoreWeave at 2.6x capex-to-revenue with $9.5bn of December financing arranged is a different risk from IREN at 21.4x revenue with 40% of remaining fiscal 2027 spend unfunded.",
    "For hyperscalers: keep the two tiers separate. Stifel's ~$1.1 trillion 2027 capex projection and Dell'Oro's 95% Q3 capex growth are real and are funded from operating cash flow. Their pauses are scheduling; neocloud pauses are solvency events.",
    "For the supply chain: Caterpillar moved twice as far as the borrower on 10 December and Dell slipped on its $132bn AI backlog. Equipment and integrator exposure to neocloud order books is the unhedged position in this trade.",
    "For credit and equity investors: watch the Nscale Q1 2027 financing print and the spread on the next lease-backed or asset-backed AI deal. That pricing, not the equity moves, is what tells you whether contracted revenue still counts as collateral."
  ],
  sources: [
    { label: "Bloomberg - 'Nscale Pauses Work on Anthropic Data Center After Cash Crunch' (10 Dec 2026)", url: "https://www.bloomberg.com/" },
    { label: "Reuters - 'Nvidia-backed Nscale halts work on Anthropic data center over funding crunch' (11 Dec 2026)", url: "https://www.reuters.com/technology/" },
    { label: "Construction Dive - 'Anthropic data center provider Nscale pauses $69B West Virginia project' (11 Dec 2026)", url: "https://www.constructiondive.com/" },
    { label: "MarketWatch - 'A $44.6 billion AI deal with Anthropic is on the line as Nvidia-backed Nscale pauses data-center construction' (10 Dec 2026)", url: "https://www.marketwatch.com/" },
    { label: "West Virginia Public Broadcasting - 'Construction Of Mason County Data Center Paused' (10 Dec 2026)", url: "https://wvpublic.org/" },
    { label: "Data Center Dynamics - 'Bloomberg Intelligence revises neocloud spending forecasts down by 40%' (7 Dec 2026)", url: "https://www.datacenterdynamics.com/" },
    { label: "24/7 Wall St. - 'Michael Burry Pegged CoreWeave as the Customer Getting Up to a Year to Pay NVIDIA...' (10 Dec 2026), incl. Nvidia 10-Q neocloud risk factor", url: "https://247wallst.com/investing/2026/12/10/michael-burry-pegged-coreweave-as-the-customer-getting-up-to-a-year-to-pay-nvidia-now-coreweave-is-down-3-after-nvidia-warned-neoclouds-may-struggle-to-raise-money/" },
    { label: "24/7 Wall St. - 'CoreWeave, Nebius and IREN: Which AI Cloud Stock Is Most Vulnerable to the Financing Crunch?' (11 Dec 2026) - Q3 2026 revenue, capex, free cash flow and interest expense tables", url: "https://247wallst.com/investing/2026/12/11/coreweave-nebius-and-iren-which-ai-cloud-stock-is-most-vulnerable-to-the-financing-crunch/" },
    { label: "PR Newswire / Dell'Oro Group - 'Data Center Capex Surged 95 Percent in 3Q 2026 as AI Infrastructure Investments Broadened' (10 Dec 2026)", url: "https://www.prnewswire.com/" },
    { label: "Crypto Briefing - 'Stifel projects hyperscaler capex will hit $1.1 trillion in 2027' (8 Dec 2026)", url: "https://cryptobriefing.com/" },
    { label: "Reuters - 'Dell shares slide as Nscale financing woes put AI data center project on hold' (11 Dec 2026)", url: "https://www.reuters.com/technology/" },
    { label: "Business Insider - \"Elon Musk says there's 'little hope' for neoclouds after Nscale pauses $45 billion Anthropic data center\" (10 Dec 2026)", url: "https://www.businessinsider.com/" }
  ],
  disclaimer:
    "Not investment advice. For informational purposes only. Original analysis is labelled; all facts are cited to the underlying reporting. Mara Quinn holds no position in any security mentioned."
};

stories.unshift(story);
fs.writeFileSync(file, JSON.stringify(stories, null, 2) + "\n", "utf8");
console.log("Added:", id, "| total stories:", stories.length);
