import type { Metadata } from "next";
import Link from "next/link";
import { getBlogPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Momentum Picks — Daily Screen",
  description:
    "Five names the momentum screen surfaced today, scored on trend structure, relative strength and volume. Every figure from public daily price data.",
  alternates: { canonical: "/blog" },
};

function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogIndex() {
  const posts = getBlogPosts();

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="kicker text-[var(--green)] text-[12px] tracking-[2px] uppercase">
        // Daily Screen
      </div>
      <h1 className="text-[clamp(26px,4vw,40px)] leading-[1.1] font-bold mt-3">
        Momentum Picks
      </h1>
      <p className="text-[var(--dim)] max-w-[640px] mt-4 text-[14px] leading-relaxed">
        Each day the screen ranks the tracked universe on momentum and surfaces five names. Posts are
        generated directly from the same price data the site uses, so the numbers in the write-up match
        the numbers in the table.
      </p>

      {posts.length === 0 ? (
        <p className="text-[var(--dim)] mt-10">No posts yet.</p>
      ) : (
        <div className="mt-10 space-y-8">
          {posts.map((p) => (
            <article key={p.slug} className="border-t border-[var(--line)] pt-6 first:border-t-0 first:pt-0">
              <div className="text-[11px] text-[var(--faint)] tracking-[1px] uppercase">
                {p.kicker} · {longDate(p.date)}
              </div>
              <h2 className="text-[clamp(18px,2.4vw,24px)] leading-[1.25] font-bold mt-2">
                <Link href={`/blog/${p.slug}`} className="hover:text-[var(--green)]">
                  {p.title}
                </Link>
              </h2>
              <p className="text-[var(--dim)] text-[14px] leading-relaxed mt-2 max-w-[760px]">
                {p.summary}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--faint)]">
                <span>Tickers <b className="text-[var(--ink)]">{p.symbols.join(", ")}</b></span>
                <Link href={`/blog/${p.slug}`} className="text-[var(--blue)] underline">
                  read the screen →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-[11px] text-[var(--faint)] mt-10 border-t border-[var(--line)] pt-4">
        Demonstration of a momentum screen on public price data. Not investment advice, not a
        recommendation to buy or sell any security.
      </p>
    </div>
  );
}
