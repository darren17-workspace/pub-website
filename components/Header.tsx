"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OutlineButton from "./OutlineButton";

const links = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/drinks", label: "Drinks" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    onScroll(); // check once on load, in case the page opens already scrolled
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 text-white">
      <div
        className={`relative overflow-hidden bg-forest transition-all duration-300 motion-reduce:transition-none ${
          scrolled
            ? "mx-3 translate-y-3 rounded-2xl shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12),0_12px_32px_-12px_rgba(46,107,58,0.6)] sm:mx-6"
            : "mx-0 translate-y-0 rounded-none"
        }`}
      >
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-wide text-gold"
          >
            Mzansi Lifestyle
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-semibold transition hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:block">
            <OutlineButton href="/events">Upcoming Events</OutlineButton>
          </div>

          <button
            className="text-2xl md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        {open && (
          <nav className="relative flex flex-col gap-4 border-t border-white/10 px-6 py-4 md:hidden">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-semibold hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}