"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import pricesData from "../data/prices.json";

const NAV = [
  { href: "/", label: "Markets" },
  { href: "/news", label: "News" },
  { href: "/blog", label: "Blog" },
  { href: "/stories", label: "Stories" },
  { href: "/filings", label: "Filings" },
  { href: "/news/archive", label: "Archive" },
];

// Real quotes from data/prices.json (daily closes via Yahoo). This used to be a
// hardcoded literal list, so the tape never actually changed.
type Quote = { symbol: string; price: number; changePct: number | null };
const TICKERS: Quote[] =
  (pricesData as { universe?: Quote[] }).universe?.map((u) => ({
    symbol: u.symbol,
    price: u.price,
    changePct: u.changePct,
  })) ?? [];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [clock, setClock] = useState("--:--:--");
  const [q, setQ] = useState("");

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const tape = [...TICKERS, ...TICKERS]
    .map(({ symbol, price, changePct }) => {
      const c = changePct ?? 0;
      const arrow = c >= 0 ? "\u25b2" : "\u25bc";
      return `<span>${symbol} <b>$${price.toFixed(2)}</b> <span class="${c >= 0 ? "up" : "down"}">${arrow} ${Math.abs(c).toFixed(2)}%</span></span>`;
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
