"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const WORDS = ["Good Vibes", "Cold Drinks", "Live Music", "Unforgettable Nights"];
const INTERVAL_MS = 2800;

export default function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative isolate flex min-h-[90svh] items-center justify-center overflow-hidden bg-ink">
      {/* Background photo */}
      <Image
        src="/images/hero.jpg"
        alt="The Mzansi Kwa Bobo's Pub lounge with DJ booth, purple sofas and string lights"
        fill
        priority
        sizes="100vw"
        className="-z-30 transform-gpu animate-kenburns object-cover object-[50%_60%] will-change-transform"
      />

      {/* Lighter overlays than before: the photo stays visible */}
      <div className="absolute inset-0 -z-20 bg-black/20" />
      <div className="absolute inset-0 -z-20 bg-gradient-to-b from-black/35 via-transparent via-50% to-ink/85" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(10,7,16,0.55)_100%)]" />

      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="animate-fade-up text-xs font-medium uppercase tracking-[0.45em] text-gold sm:text-sm">
          Mzansi Kwa Bobo&apos;s Pub
        </p>

        <h1
          className="animate-fade-up mt-6 font-display text-5xl leading-tight font-semibold text-gold drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] sm:text-7xl"
          style={{ animationDelay: "0.15s" }}
        >
          Where Mzansi comes for
          <span className="sr-only"> good vibes, cold drinks and live music</span>
          <span aria-hidden="true" className="mt-2 block min-h-[1.2em] italic text-gold-soft">
            <span key={index} className="inline-block animate-word-in">
              {WORDS[index]}
            </span>
          </span>
        </h1>

        <p
          className="animate-fade-up mx-auto mt-8 max-w-xl text-base text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] sm:text-lg"
          style={{ animationDelay: "0.3s" }}
        >
          Great music, ice-cold drinks and a lounge made for long nights with your people.
        </p>

        <div
          className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          style={{ animationDelay: "0.45s" }}
        >
          <Link
            href="/events"
            className="w-full rounded-full bg-gold px-8 py-3.5 text-sm font-semibold tracking-wide text-ink transition hover:bg-gold-soft sm:w-auto"
          >
            See Upcoming Events
          </Link>
          <Link
            href="/drinks"
            className="w-full rounded-full border border-white/40 px-8 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:border-gold hover:text-gold sm:w-auto"
          >
            Browse Drinks
          </Link>
        </div>
      </div>

      <a
        href="#events"
        aria-label="Scroll to events"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bob text-white/70 transition hover:text-gold"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}