"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import NavLinks from "./NavLinks";
import OutlineButton from "./OutlineButton";
import CartLink from "./CartLink";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 text-white">
      <div
        className={`relative overflow-hidden transition-[margin,transform,border-radius,box-shadow,background-color] duration-300 motion-reduce:transition-none ${
          scrolled
            ? "mx-3 translate-y-3 rounded-2xl border border-white/15 bg-ink/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_32px_-12px_rgba(0,0,0,0.7)] backdrop-blur-md backdrop-saturate-150 sm:mx-6"
            : "mx-0 translate-y-0 rounded-none border-b border-white/10 bg-ink"
        }`}
      >
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="font-serif text-2xl font-bold tracking-wide text-silver"
          >
            Mzansi Lifestyle
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            <NavLinks variant="desktop" />
          </nav>

          {/* Desktop: cart icon next to the Sign in / Register button */}
          <div className="hidden items-center gap-4 md:flex">
            <CartLink />
            <OutlineButton href="/login">Sign in / Register</OutlineButton>
          </div>

          {/* Mobile: cart icon stays visible beside the menu button */}
          <div className="flex items-center gap-2 md:hidden">
            <CartLink />
            <button
              className="text-2xl"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile menu: slides open */}
        <div
          id="mobile-menu"
          inert={!open}
          className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none md:hidden ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <nav aria-label="Mobile" className="min-h-0 overflow-hidden px-6">
            <div className="flex flex-col gap-4 border-t border-white/10 py-4">
              <NavLinks variant="mobile" onNavigate={() => setOpen(false)} />
              <OutlineButton href="/login">Sign in / Register</OutlineButton>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}