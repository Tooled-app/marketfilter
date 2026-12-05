import Link from "next/link";
import blogData from "../../data/blog.json";
import pricesData from "../../data/prices.json";

export const metadata = {
  title: "Momentum Blog — Market Filter",
  description:
    "Daily momentum screen: five names scored on trend structure, relative strength and volume, with the reasoning shown.",
};

type Section = {
  rank: number;
  symbol: string;
  name: string;
  price: number;
  changePct: number | null;
  score: number;
  signals: string[];
};

type Post = {
  slug: string;
  date: string;
  title: string;
  kicker: string;
  summary: string;
  symbols: string[];
  sections: Section[];
};

const posts: Post[] = (blogData as { posts?: Post[] }).posts ?? [];
const generatedAt = (blogData as { generatedAt?: string }).generatedAt;

const pricesUniverse =
  (pricesData as { universe?: { symbol: string; name: string; price: number; changePct: number | null }[] })
    .universe ?? [];

function longDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogIndex() {
  const [lead, ...rest] = posts;

  return (
    <div className="max-w-6xl mx-auto px-6">
      <section className="hero py-14 border-b border-[var(--line)]">
        <div className="kicker">// Daily Screen</div>
        <h1 className="text-[clamp(28px,4.5vw,46px)] leading-[1.1] font-bold max-w-[760px] mt-4">
          Five names, scored, <span className="accent">every day</span>.
        </h1>
        <p className="text-[var(--dim)] max-w-[620px] mt-4">
          A daily momentum screen over {pricesUniverse.length} names. Each post ranks the top five on trend
          position, relative strength, volume and proximity to the 52-week high — and shows every figure behind
          the score.
        </p>
        <div className="mt-6 flex gap-6 text-[12px] text-[var(--faint)]">
          <span>
            Updated <b className="text-[var(--ink)]">{generatedAt ? longDate(generatedAt.slice(0, 10)) : "-"}</b>
          </span>
          <span>
            Posts <b className="text-[var(--ink)]">{posts.length}</b>
          </span>
          <span>
            Universe <b className="text-[var(--ink)]">{pricesUniverse.length}</b>
          </span>
        </div>
      </section>

      {posts.length === 0 && (
        <p className="py-10 text-[var(--dim)]">No posts yet — the screen runs each morning.</p>
      )}

      {lead && (
        <article className="mt-8 border border-[var(--line)] bg-[var(--panel)] p-6">
          <div className="kicker text-[var(--green)] text-[12px] tracking-[2px] uppercase">
            // Latest · {longDate(lead.date)}
          </div>
          <h2 className="text-[clamp(20px,2.6vw,28px)] leading-[1.2] font-bold mt-3">
            <Link href={`/blog/${lead.slug}`} className="hover:text-[var(--green)]">
              {lead.title}
            </Link>
          </h2>
          <p className="text-[var(--dim)] text-[14px] mt-3 max-w-[780px] leading-relaxed">{lead.summary}</p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--faint)]">
            {lead.sections.map((s) => (
              <span key={s.symbol}>
                {s.symbol} <b className="text-[var(--ink)]">{s.score}</b>
              </span>
            ))}
          </div>
          <Link href={`/blog/${lead.slug}`} className="inline-block mt-4 text-[var(--blue)] underline text-[13px]">
            read today&apos;s screen →
          </Link>
        </article>
      )}

      {rest.length > 0 && (
        <section className="mt-10">
          <div className="sec flex items-baseline justify-between mb-6">
            <h2>Earlier screens</h2>
          </div>
          <div className="space-y-4">
            {rest.map((p) => (
              <article key={p.slug} className="story">
                <div className="time">{longDate(p.date)}</div>
                <div>
                  <div className="title">
                    <Link href={`/blog/${p.slug}`} className="hover:text-[var(--green)]">
                      {p.title}
                    </Link>
                  </div>
                  <div className="src">{p.symbols.join(" · ")}</div>
                </div>
                <div className="score">
                  Top<b>{p.sections[0]?.score ?? "-"}</b>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <p className="text-[11px] text-[var(--faint)] mt-10">
        Method demonstration on public price data. Not investment advice and not a recommendation to buy or sell
        any security.
      </p>
    </div>
  );
}
