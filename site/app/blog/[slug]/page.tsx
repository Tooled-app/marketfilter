import type { Metadata } from "next";
import Link from "next/link";
import { getBlogPosts, getBlogPost } from "@/lib/data";

// Static export: enumerate every post at build time.
export function generateStaticParams() {
  return getBlogPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
      publishedTime: post.date,
    },
  };
}

const money = (n: number | null) =>
  n == null
    ? "—"
    : `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const pct = (n: number | null) => {
  if (n == null) return "—";
  const s = `${Math.abs(n).toFixed(2)}%`;
  return n >= 0 ? `+${s}` : `-${s}`;
};

function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Inline sparkline drawn from the real 20-session close series. */
function Spark({ points, up }: { points: string; up: boolean }) {
  return (
    <svg className="block w-full h-8" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={up ? "#3ddc84" : "#ff5c5c"}
        strokeWidth="1.5"
      />
    </svg>
  );
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-2xl font-bold">Post not found.</h1>
        <Link href="/blog" className="text-[var(--blue)] underline mt-4 inline-block">
          Back to Momentum Picks
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-6 py-10">
      <Link href="/blog" className="text-[12px] text-[var(--dim)] hover:text-[var(--green)]">
        ← All Momentum Picks
      </Link>

      <div className="kicker text-[var(--green)] text-[12px] tracking-[2px] uppercase mt-6">
        {post.kicker} · {longDate(post.date)}
      </div>
      <h1 className="text-[clamp(24px,4vw,36px)] leading-[1.15] font-bold mt-3">{post.title}</h1>

      <p className="text-[var(--dim)] text-[15px] leading-relaxed mt-4">{post.summary}</p>

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--faint)]">
        <span>Tickers <b className="text-[var(--ink)]">{post.symbols.join(", ")}</b></span>
        <span>Screen <b className="text-[var(--ink)]">momentum, 0–100</b></span>
      </div>

      <div className="mt-8 border-l-2 border-[var(--green)] pl-4 py-1">
        <div className="text-[11px] text-[var(--green)] tracking-[1px] uppercase">Today&apos;s screen</div>
        <p className="text-[14px] leading-relaxed mt-2 text-[var(--ink)]">{post.intro}</p>
      </div>

      {/* Summary table */}
      <div className="mt-8 border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-[1px] text-[var(--faint)] border-b border-[var(--line)]">
              <th className="text-left p-3">#</th>
              <th className="text-left p-3">Symbol</th>
              <th className="text-right p-3">Price</th>
              <th className="text-right p-3">Day</th>
              <th className="text-right p-3">1 month</th>
              <th className="text-right p-3">Score</th>
            </tr>
          </thead>
          <tbody>
            {post.sections.map((s) => (
              <tr key={s.symbol} className="border-b border-[var(--line)] last:border-b-0">
                <td className="p-3 text-[var(--faint)]">{s.rank}</td>
                <td className="p-3 font-bold">
                  <a href={`#${s.symbol}`} className="hover:text-[var(--green)]">
                    {s.symbol}
                  </a>
                </td>
                <td className="p-3 text-right">{money(s.price)}</td>
                <td
                  className="p-3 text-right"
                  style={{ color: (s.changePct ?? 0) >= 0 ? "#3ddc84" : "#ff5c5c" }}
                >
                  {pct(s.changePct)}
                </td>
                <td
                  className="p-3 text-right"
                  style={{ color: (s.ret1m ?? 0) >= 0 ? "#3ddc84" : "#ff5c5c" }}
                >
                  {pct(s.ret1m)}
                </td>
                <td className="p-3 text-right font-bold">{s.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Per-pick detail */}
      <div className="mt-10 space-y-12">
        {post.sections.map((s) => (
          <section key={s.symbol} id={s.symbol} className="scroll-mt-24">
            <div className="flex items-baseline justify-between flex-wrap gap-2 border-b border-[var(--line)] pb-2">
              <h2 className="text-[clamp(18px,2.4vw,22px)] font-bold">
                <span className="text-[var(--faint)] text-[14px] mr-2">{s.rank}.</span>
                {s.symbol}
                <span className="text-[var(--dim)] font-normal text-[14px] ml-2">{s.name}</span>
              </h2>
              <div className="text-[13px]">
                <b>{money(s.price)}</b>{" "}
                <span style={{ color: (s.changePct ?? 0) >= 0 ? "#3ddc84" : "#ff5c5c" }}>
                  {pct(s.changePct)}
                </span>
                <span className="text-[var(--faint)] ml-3">score {s.score}</span>
              </div>
            </div>

            <div className="mt-3 grid gap-4 md:grid-cols-[1fr_180px]">
              <div>
                <p className="text-[14px] leading-relaxed text-[var(--ink)]">{s.commentary}</p>

                {s.signals.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {s.signals.map((sig, i) => (
                      <li
                        key={i}
                        className="text-[11px] px-2 py-1 border border-[var(--line)] text-[var(--dim)]"
                      >
                        {sig}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border border-[var(--line)] p-3 bg-[var(--panel)]">
                <div className="text-[10px] uppercase tracking-[1px] text-[var(--faint)]">
                  20 sessions
                </div>
                <Spark points={s.spark} up={(s.ret1m ?? 0) >= 0} />
                <dl className="mt-2 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <dt className="text-[var(--faint)]">20d</dt>
                    <dd>{money(s.sma20)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--faint)]">50d</dt>
                    <dd>{money(s.sma50)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--faint)]">200d</dt>
                    <dd>{money(s.sma200)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[var(--line)] pt-1 mt-1">
                    <dt className="text-[var(--faint)]">52w high</dt>
                    <dd>{money(s.high52)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--faint)]">52w low</dt>
                    <dd>{money(s.low52)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Corroborating material already on the site */}
            {(s.news.length > 0 || s.filings.length > 0 || s.stories.length > 0) && (
              <div className="mt-4 border-t border-[var(--line)] pt-3">
                <div className="text-[10px] uppercase tracking-[1px] text-[var(--blue)]">
                  On the feed
                </div>
                <ul className="mt-2 space-y-1 text-[12px]">
                  {s.news.map((n, i) => (
                    <li key={`n${i}`}>
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--blue)] underline"
                      >
                        {n.title}
                      </a>
                      <span className="text-[var(--faint)]"> — {n.source}</span>
                    </li>
                  ))}
                  {s.filings.map((f, i) => (
                    <li key={`f${i}`} className="text-[var(--dim)]">
                      SEC {f.form} filed {f.filed}
                      {f.items ? ` · items ${f.items}` : ""}
                    </li>
                  ))}
                  {s.stories.map((st) => (
                    <li key={st.id}>
                      <Link href={`/stories/${st.id}`} className="text-[var(--blue)] underline">
                        {st.headline}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Method */}
      <div className="mt-12 border border-[var(--line)] bg-[var(--panel)] p-5">
        <div className="text-[11px] text-[var(--amber)] tracking-[1px] uppercase">How the score works</div>
        <p className="text-[13px] leading-relaxed mt-2 text-[var(--ink)]">{post.method}</p>
      </div>

      <p className="text-[11px] text-[var(--faint)] mt-6 border-t border-[var(--line)] pt-4">
        {post.disclaimer}
      </p>
      <p className="text-[11px] text-[var(--faint)] mt-2">
        Price data generated {new Date(post.generatedAt).toUTCString()}.
      </p>
    </article>
  );
}
