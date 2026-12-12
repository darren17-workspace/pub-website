"use client";

import { useEffect, useRef, useState } from "react";

export type Chip = { slug: string; name: string };

const base =
  "block whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const on = "border-gold bg-gold text-ink";
const off = "border-gold/35 text-white/80 hover:border-gold hover:text-gold";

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
  const [active, setActive] = useState("");
  const listRef = useRef<HTMLUListElement>(null);

  // Measure the floating header so the bar sits right underneath it
  useEffect(() => {
    const root = document.documentElement;
    function measure() {
      const header = document.querySelector("header");
      const height = header ? header.getBoundingClientRect().height : 84;
      root.style.setProperty("--chips-top", `${Math.round(height + 20)}px`);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--chips-top");
    };
  }, []);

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

  // Scroll-spy: the last section whose top has passed the line is the current one
  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const top = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--chips-top")
      );
      const line = (Number.isFinite(top) ? top : 104) + 56 + 90;

      let current = "";
      for (const chip of chips) {
        const el = document.getElementById(chip.slug);
        if (el && el.getBoundingClientRect().top <= line) current = chip.slug;
      }
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd && chips.length > 0) current = chips[chips.length - 1].slug;

      setActive(current);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chips]);

  // Keep the lit chip in view when the row scrolls sideways (phones)
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !chip) return;
    list.scrollTo({
      left: chip.offsetLeft - (list.clientWidth - chip.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav
      aria-label="Drink types"
      className="menu-chips sticky z-30 border-y border-gold/15 bg-ink/85 backdrop-blur-md"
    >
      <ul
        ref={listRef}
        className="relative mx-auto flex h-14 max-w-6xl items-center gap-2 overflow-x-auto px-4 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <li className="shrink-0">
          <a
            href="#menu"
            onClick={(e) => go(e, "menu")}
            aria-current={active === "" ? "true" : undefined}
            className={`${base} ${active === "" ? on : off}`}
          >
            All
          </a>
        </li>
        {chips.map((chip) => (
          <li key={chip.slug} className="shrink-0">
            <a
              href={`#${chip.slug}`}
              onClick={(e) => go(e, chip.slug)}
              aria-current={active === chip.slug ? "true" : undefined}
              className={`${base} ${active === chip.slug ? on : off}`}
            >
              {chip.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}