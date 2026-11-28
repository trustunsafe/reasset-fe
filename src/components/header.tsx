"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "./logo";
import { btnPrimary } from "./ui";

export const NAV = [
  { href: "/properties", label: "Properties" },
  { href: "/properties?upcoming=1", label: "Upcoming auctions" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About us" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="sticky top-0 z-20 border-b border-line-header bg-white/96 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-6 py-3">
        <Brand width={150} priority />
        <nav className="hidden items-center gap-7 text-[15px] font-medium nav:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-ink hover:text-accent">{n.label}</Link>
          ))}
          <Link href="/contact" className={`${btnPrimary} px-5! py-[11px]! text-[15px]!`}>Talk to an advisor</Link>
        </nav>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex size-11 flex-col items-center justify-center gap-[5px] rounded-control border border-line-soft nav:hidden"
        >
          <span className="h-0.5 w-[18px] bg-ink" />
          <span className="h-0.5 w-[18px] bg-ink" />
          <span className="h-0.5 w-[18px] bg-ink" />
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="flex flex-col border-t border-line-header px-6 pt-2 pb-5 text-[17px] font-medium nav:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={close} className="py-3 text-ink">{n.label}</Link>
          ))}
          <Link href="/contact" onClick={close} className={`${btnPrimary} mt-2 py-3.5!`}>Talk to an advisor</Link>
        </nav>
      )}
    </header>
  );
}
