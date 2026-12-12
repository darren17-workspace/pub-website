"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  id: string; // the category slug, used to remember where this row was slid to
  label: string; // e.g. "Beer", used for screen readers
  children: React.ReactNode; // the <li class="menu-slide"> cards
};

const MEMORY = "drink-row-";

const arrow =
  "absolute top-[36%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-ink/85 text-gold shadow-lg backdrop-blur-md transition duration-300 hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-0 sm:h-11 sm:w-11";

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={flip ? "rotate-180" : ""}
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function DrinkRow({ id, label, children }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  // Start with both true: no arrows until we know the row really scrolls
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    // Back from a drink page: return to the card you had slid to
    try {
      const saved = Number(window.sessionStorage.getItem(MEMORY + id));
      if (Number.isFinite(saved) && saved > 0) {
        el.scrollTo({ left: saved, behavior: "instant" });
      }
    } catch {
      // Storage blocked: the row simply starts at the first card
    }

    let frame = requestAnimationFrame(measure);
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        measure();
        try {
          window.sessionStorage.setItem(MEMORY + id, String(Math.round(el.scrollLeft)));
        } catch {
          // Storage blocked: nothing to remember, nothing breaks
        }
      });
    };

    el.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [id, measure]);

  // One press = exactly one card (card width + gap)
  function slide(direction: 1 | -1) {
    const el = listRef.current;
    if (!el) return;

    const first = el.children[0] as HTMLElement | undefined;
    if (!first) return;
    const second = el.children[1] as HTMLElement | undefined;
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * step, behavior: reduce ? "auto" : "smooth" });
  }

  const canScroll = !(edge.start && edge.end);

  return (
    <div className="relative">
      {canScroll && (
        <>
          <button
            type="button"
            aria-label={`Previous ${label}`}
            disabled={edge.start}
            onClick={() => slide(-1)}
            className={`${arrow} left-1 sm:left-2`}
          >
            <Chevron flip />
          </button>
          <button
            type="button"
            aria-label={`Next ${label}`}
            disabled={edge.end}
            onClick={() => slide(1)}
            className={`${arrow} right-1 sm:right-2`}
          >
            <Chevron />
          </button>
        </>
      )}

      {/* The padding lets hover lift and glow show without being clipped, and the
          negative margins let the row slide right to the edge of the screen */}
      <ul
        ref={listRef}
        role="list"
        aria-label={label}
        className="menu-row -mx-4 snap-x snap-mandatory overflow-x-auto scroll-pl-4 px-4 pt-3 pb-6 sm:-mx-6 sm:scroll-pl-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </div>
  );
}