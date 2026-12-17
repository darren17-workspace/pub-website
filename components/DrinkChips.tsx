"use client";

import { useEffect } from "react";

export type Chip = { slug: string; name: string };

const base =
  "block whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";
const on = "border-forest bg-forest text-cream";
const off = "border-gold/60 text-forest hover:border-forest hover:bg-forest/5";

function scrollToId(id: string, smooth: boolean) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({
    block: "start",
    behavior: smooth && !reduce ? "smooth" : "instant",
  });
}

// Scrolls without touching the address bar, so the browser's Back button
// leaves the menu instead of stepping through chip taps.
function go(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  scrollToId(id, true);
}

export default function DrinkChips({ chips }: { chips: Chip[] }) {
  // Arriving from a link such as /drinks#beer (home page tile, old address,
  // "Back to all drinks"): jump to that row, then clear the #hash from the
  // address so Back restores where you were, not this jump.
  useEffect(() => {
    let id = "";
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    if (!id) return;
    if (id !== "menu" && !chips.some((chip) => chip.slug === id)) return;

    const frame = requestAnimationFrame(() => {
      scrollToId(id, false);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    });
    return () => cancelAnimationFrame(frame);
  }, [chips]);

  return (
    <nav aria-label="Drink types" className="border-y border-gold/40 bg-cream">
      <ul className="relative mx-auto flex h-14 max-w-6xl items-center gap-2 overflow-x-auto px-4 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <li className="shrink-0">
          <a href="#menu" onClick={(e) => go(e, "menu")} className={`${base} ${on}`}>
            All
          </a>
        </li>
        {chips.map((chip) => (
          <li key={chip.slug} className="shrink-0">
            <a
              href={`#${chip.slug}`}
              onClick={(e) => go(e, chip.slug)}
              className={`${base} ${off}`}
            >
              {chip.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}