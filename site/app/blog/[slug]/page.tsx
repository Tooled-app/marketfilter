import Link from "next/link";
import { notFound } from "next/navigation";
import blogData from "../../../data/blog.json";

type Section = {
  rank: number;
  symbol: string;
  name: string;
  exchange?: string;
  price: number;
  previousClose: number | null;
  changePct: number | null;
  score: number;
  signals: string[];
  spark: string;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  high52: number;
  low52: number;
  ret1m: number | null;
  ret3m: number | null;
  ret6m: number | null;
  ret12m: number | null;
  avgVol20: number;
  commentary: string;
  news: { title: string; link: string; source: string; pubDate: string }[];
  filings: { form: string; filed: string; items: string | null }[];
  stories: { headline: string; id: string }[];
};

type Post = {
  slug: string;
  date: string;
  title: string;
  kicker: string;
  summary: string;
  intro: string;
  method: string;
  disclaimer: string;
  generatedAt: string;
  symbols: string[];
  sections: Section[];
};

const posts: Post[] = (blogData as { posts?: Post[] }).posts ?? [];

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

function longDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const money = (n: number | null) =>
  n == null
    ? "—"
    : `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const pct = (n: number | null) => {
  if (n == null) return "—";
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
};

const big = (n: number | null) => {
  if (n == null) return "—";
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}bn`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}m`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return String(n);
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: "Not found — Market Filter" };
  return { title: `${post.title} — Market Filter`, description: post.summary };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <div className="max-w-6xl mx-auto px-6">
      <article className="py-10">
        <div className="kicker">
          // {post.kicker} · {longDate(post.date)}
        </div>
        <h1 className="text-[clamp(26px,4vw,40px)] leading-[1.15] font-bold max-w-[840px] mt-4">{post.title}</h1>
        <p className="text-[var(--dim)] max-w-[720px] mt-4 leading-relaxed">{post.intro}</p>

        <div className="mt-10 space-y-10">
          {post.sections.map((s) => (
            <section key={s.symbol} className="border-t border-[var(--line)] pt-6">
              <div className="flex items-baseline justify-between flex-wrap gap-3">
                <h2 className="text-[clamp(20px,2.4vw,26px)] font-bold">
                  <span className="text-[var(--faint)] mr-2">{s.rank}.</span>
                  {s.symbol}
                  <span className="text-[var(--dim)] font-normal text-[15px] ml-2">{s.name}</span>
                </h2>
                <div className="flex items-baseline gap-4 text-[13px]">
                  <span className="text-[16px] font-bold">{money(s.price)}</span>
                  <span className={((s.changePct ?? 0) >= 0 ? "text-[var(--green)]" : "text-[var(--red)]") + " font-bold"}>
                    {pct(s.changePct)}
                  </span>
                  <span className="text-[var(--faint)]">
                    score <b className="text-[var(--ink)]">{s.score}</b>
                  </span>
                </div>
              </div>

              {/* real 20-session sparkline from prices.json */}
              <svg className="block mt-3 w-full h-10 max-w-[320px]" viewBox="0 0 100 28" preserveAspectRatio="none">
                <polyline
                  points={s.spark}
                  fill="none"
                  stroke={(s.changePct ?? 0) >= 0 ? "#3ddc84" : "#ff5c5c"}
                  strokeWidth="1.5"
                />
              </svg>

              <p className="text-[var(--dim)] text-[14px] mt-4 leading-relaxed max-w-[780px]">{s.commentary}</p>

              <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-[12px] max-w-[720px]">
                <div>
                  <dt className="text-[var(--faint)]">20-day avg</dt>
                  <dd className="text-[var(--ink)]">{money(s.sma20)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">50-day avg</dt>
                  <dd className="text-[var(--ink)]">{money(s.sma50)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">200-day avg</dt>
                  <dd className="text-[var(--ink)]">{money(s.sma200)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">52-week high</dt>
                  <dd className="text-[var(--ink)]">{money(s.high52)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">1 month</dt>
                  <dd className="text-[var(--ink)]">{pct(s.ret1m)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">3 months</dt>
                  <dd className="text-[var(--ink)]">{pct(s.ret3m)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">6 months</dt>
                  <dd className="text-[var(--ink)]">{pct(s.ret6m)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--faint)]">12 months</dt>
                  <dd className="text-[var(--ink)]">{pct(s.ret12m)}</dd>
                </div>
              </dl>

              <div className="mt-5 max-w-[780px]">
                <div className="text-[12px] text-[var(--faint)] uppercase tracking-[1px] mb-2">
                  Why it scored {s.score}
                </div>
                <ul className="text-[13px] text-[var(--dim)] space-y-1">
                  {s.signals.length ? (
                    s.signals.map((sig) => <li key={sig}>· {sig}</li>)
                  ) : (
                    <li>· no positive signals in the current window</li>
                  )}
                </ul>
              </div>

              {(s.news.length > 0 || s.filings.length > 0 || s.stories.length > 0) && (
                <div className="mt-5 max-w-[780px] border-l-2 border-[var(--line)] pl-4">
                  {s.stories.map((st) => (
                    <p key={st.id} className="text-[13px] mb-2">
                      <span className="text-[var(--faint)]">Investigation: </span>
                      <Link href={`/stories/${st.id}`} className="text-[var(--blue)] underline">
                        {st.headline}
                      </Link>
                    </p>
                  ))}
                  {s.filings.map((f) => (
                    <p key={`${f.form}-${f.filed}`} className="text-[13px] text-[var(--dim)] mb-1">
                      <span className="text-[var(--faint)]">SEC {f.form}</span> filed {f.filed}
                      {f.items ? ` · items ${f.items}` : ""}
                    </p>
                  ))}
                  {s.news.map((n) => (
                    <p key={n.link} className="text-[13px] mb-1">
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--blue)] underline"
                      >
                        {n.title}
                      </a>
                      <span className="text-[var(--faint)]"> — {n.source}</span>
                    </p>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        <section className="mt-12 border-t border-[var(--line)] pt-6">
          <h2 className="text-[16px] font-bold mb-2">How the score works</h2>
          <p className="text-[var(--dim)] text-[13px] max-w-[780px] leading-relaxed">{post.method}</p>
          <p className="text-[11px] text-[var(--faint)] mt-4 max-w-[780px] leading-relaxed">{post.disclaimer}</p>
          <p className="text-[11px] text-[var(--faint)] mt-2">
            Prices struck {new Date(post.generatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC.
          </p>
        </section>

        <div className="mt-8">
          <Link href="/blog" className="text-[var(--blue)] underline text-[13px]">
            ← all screens
          </Link>
        </div>
      </article>
    </div>
  );
}
