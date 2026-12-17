"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const PHOTO_MS = 5000; // how long the photo slide stays before looping back to the video
const SLIDE_MS = 700; // slide movement time (matches duration-700 below)

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const firstRun = useRef(true);
  const [active, setActive] = useState(0); // 0 = video slide, 1 = photo slide
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState<boolean | null>(null);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Jump to the final frame (the finished glass) instead of playing.
  const showLastFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const jump = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(video.duration - 0.05, 0);
      }
    };
    if (video.readyState >= 1) jump();
    else video.addEventListener("loadedmetadata", jump, { once: true });
  }, []);

  // Video slide: play from the start when it comes into view, pause when it leaves.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduce === null) return;
    if (reduce) {
      showLastFrame();
      return;
    }
    if (active !== 0) {
      video.pause();
      // Once the video slide is off screen, rewind it so it comes back showing the first frame.
      const rewind = setTimeout(() => {
        video.currentTime = 0;
      }, SLIDE_MS + 100);
      return () => clearTimeout(rewind);
    }
    const delay = firstRun.current ? 0 : SLIDE_MS;
    firstRun.current = false;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const id = setTimeout(() => {
      video.muted = true;
      video.currentTime = 0;
      video.play().catch(() => {
        // Autoplay blocked: show the finished glass, then move on to the photo.
        showLastFrame();
        fallback = setTimeout(() => setActive(1), 3000);
      });
    }, delay);
    return () => {
      clearTimeout(id);
      if (fallback) clearTimeout(fallback);
    };
  }, [active, reduce, showLastFrame]);

  // Photo slide: loop back to the video after a while (not while hovered or focused).
  useEffect(() => {
    if (reduce !== false || paused || active !== 1) return;
    const id = setTimeout(() => setActive(0), PHOTO_MS);
    return () => clearTimeout(id);
  }, [active, paused, reduce]);

  const pos = (i: number) =>
    i === active ? "translate-x-0" : i < active ? "-translate-x-full" : "translate-x-full";

  return (
    <section className="relative overflow-hidden bg-ink">
      <h1 className="sr-only">
        Mzansi Kwa Bobo&apos;s Pub: Palm Ridge&apos;s home of Ebumnandini. Where Mzansi comes for good
        vibes, cold drinks, live music and unforgettable nights
      </h1>

      <div
        className="relative grid overflow-hidden md:h-[min(56.25vw,100svh)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Slide 1: the video */}
        <div
          aria-hidden={active !== 0}
          className={`relative col-start-1 row-start-1 flex min-h-[56svh] flex-col justify-center transition-transform duration-700 ease-in-out motion-reduce:transition-none md:block md:min-h-0 ${pos(0)}`}
        >
          <video
            ref={videoRef}
            className="hero-video block aspect-video w-full md:absolute md:inset-0 md:h-full md:object-cover"
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
            onEnded={() => setActive(1)}
          >
            <source src="/videos/bobos-pub-hero.mp4" type="video/mp4" />
          </video>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/4 bg-gradient-to-t from-ink/70 to-transparent md:block" />
        </div>

        {/* Slide 2: the lounge photo */}
        <div
          aria-hidden={active !== 1}
          className={`relative col-start-1 row-start-1 transition-transform duration-700 ease-in-out motion-reduce:transition-none ${pos(1)}`}
        >
          <Image
            src="/images/hero.jpg"
            alt="The Mzansi Kwa Bobo's Pub lounge with DJ booth, purple sofas and string lights"
            fill
            sizes="100vw"
            loading="eager"
            className="object-cover object-[50%_40%]"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/45 to-ink/10 md:bg-gradient-to-r md:from-ink/90 md:via-ink/50 md:to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-ink/80 to-transparent md:block" />

          <div className="absolute inset-x-0 bottom-0 p-6 pb-10 text-center md:inset-x-auto md:bottom-[24%] md:left-[6.5%] md:max-w-[36%] md:p-0 md:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.45em] text-gold sm:text-sm">
              Mzansi Kwa Bobo&apos;s Pub
            </p>
            <h2 className="mt-4 font-display text-4xl leading-tight font-semibold text-gold drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] md:text-5xl lg:text-6xl">
              Palm Ridge&rsquo;s Home of Ebumnandini.
            </h2>
            <p className="mt-4 text-base text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] sm:text-lg">
              Cold drinks, heavy grooves, and proper kasi hospitality.
            </p>
            <p className="mt-3 font-display text-xl italic text-gold-soft">Pull up to Kwa Bobo&rsquo;s Pub</p>
          </div>
        </div>

        {/* Slide dots */}
        <div className="absolute bottom-3 right-4 z-20 flex items-center md:bottom-6 md:right-[6.5%]">
          {[0, 1].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              aria-label={i === 0 ? "Show the video" : "Show the lounge photo"}
              aria-current={active === i}
              className="rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span
                className={`block h-2.5 rounded-full transition-all ${
                  active === i ? "w-6 bg-gold" : "w-2.5 bg-white/50"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Buttons: one set, always in the same place */}
      <div
        className="animate-fade-up relative z-10 flex flex-col items-center justify-center gap-4 px-6 py-8 sm:flex-row md:absolute md:bottom-[11%] md:left-[6.5%] md:justify-start md:p-0"
        style={{ animationDelay: "0.4s" }}
      >
        <Link
          href="/events"
          className="w-full rounded-full bg-gold px-8 py-3.5 text-center text-sm font-semibold tracking-wide text-ink transition hover:bg-gold-soft sm:w-auto"
        >
          See Upcoming Events
        </Link>
        <Link
          href="/drinks"
          className="w-full rounded-full border border-white/40 px-8 py-3.5 text-center text-sm font-semibold tracking-wide text-white transition hover:border-gold hover:text-gold sm:w-auto"
        >
          Browse Drinks
        </Link>
      </div>

      <a
        href="#events"
        aria-label="Scroll to events"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 animate-bob text-white/70 transition hover:text-gold md:block"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}