"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Markets" },
  { href: "/news", label: "News" },
  { href: "/blog", label: "Blog" },
  { href: "/stories", label: "Stories" },
  { href: "/filings", label: "Filings" },
  { href: "/news/archive", label: "Archive" },
];

// Quotes are fetched client-side from /quotes.json rather than imported.
// Importing them into this shared Header baked prices into all ~121 prerendered
// pages, so every daily price change rewrote the entire 7.8 MB build and forced
// a full re-upload - which repeatedly failed on this host's connection.
type TapeQuote = { s: string; p: number; c: number | null };

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [clock, setClock] = useState("--:--:--");
  const [q, setQ] = useState("");
  const [quotes, setQuotes] = useState<TapeQuote[]>([]);

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch after paint so the prerendered HTML stays price-free.
  useEffect(() => {
    let cancelled = false;
    fetch("/quotes.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d && Array.isArray(d.quotes)) setQuotes(d.quotes);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const tape = [...quotes, ...quotes]
    .map(({ s, p, c: raw }) => {
      const c = raw ?? 0;
      const arrow = c >= 0 ? "\u25b2" : "\u25bc";
      return `<span>${s} <b>$${p.toFixed(2)}</b> <span class="${c >= 0 ? "up" : "down"}">${arrow} ${Math.abs(c).toFixed(2)}%</span></span>`;
    })
    .join("");

  return (
    <>
      <div className="tape" dangerouslySetInnerHTML={{ __html: `<div class="tape-inner">${tape}</div>` }} />
      <header className="site-header">
        <div className="max-w-6xl mx-auto px-6 h-[60px] flex items-center justify-between">
          <Link href="/" className="logo">
            MARKET<span className="pulse">FILTER</span>
            <span className="cursor" />
          </Link>
          <nav className="nav flex gap-7">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`nav-link ${pathname === n.href ? "active" : ""}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <form onSubmit={submitSearch} className="flex items-center gap-2">
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="hidden md:block w-[140px] px-3 py-1.5 text-[12px] bg-[var(--panel)] border border-[var(--line)] text-[var(--ink)] rounded focus:outline-none focus:border-[var(--green)]"
              />
              <button type="submit" className="btn">Search</button>
            </form>
            <button className="btn solid">Live</button>
            <span className="hidden lg:block text-[12px] text-[var(--dim)]">{clock}</span>
          </div>
        </div>
      </header>
    </>
  );
}
