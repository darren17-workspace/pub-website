"use client";

import { useEffect, useMemo, useState } from "react";
import { cleanQuery, matchesQuery } from "@/lib/productMatch";
import DrinksMenu, { type DrinkGroup } from "./DrinksMenu";

export default function DrinksBrowser({ groups }: { groups: DrinkGroup[] }) {
  const [typed, setTyped] = useState("");
  const query = cleanQuery(typed);

  // Arriving from a link such as /drinks#gin (breadcrumb, "View all"): jump to
  // that row, then clear the #hash so the Back button restores where you were.
  useEffect(() => {
    let id = "";
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    if (!id || !groups.some((group) => group.slug === id)) return;

    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    });
    return () => cancelAnimationFrame(frame);
  }, [groups]);

  // Keep only matching drinks, and drop categories left empty
  const { shown, count } = useMemo(() => {
    const shown = groups
      .map((group) => ({
        ...group,
        products: group.products.filter((p) => matchesQuery(p, group.name, query)),
      }))
      .filter((group) => group.products.length > 0);
    const count = shown.reduce((total, group) => total + group.products.length, 0);
    return { shown, count };
  }, [groups, query]);

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-2 sm:px-6">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full max-w-xl">
          <label htmlFor="drink-search" className="sr-only">
            Search drinks
          </label>
          <input
            id="drink-search"
            type="search"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setTyped("");
            }}
            maxLength={50}
            autoComplete="off"
            placeholder="Search drinks, e.g. vodka"
            className="w-full rounded-lg border border-gold/60 bg-white px-4 py-2.5 text-ink placeholder:text-black/50 focus:outline-2 focus:outline-offset-2 focus:outline-forest"
          />
        </form>

        {/* Read out by screen readers only, so the page itself shows no count */}
        <p className="sr-only" aria-live="polite">
          {query ? `${count} ${count === 1 ? "drink" : "drinks"} found` : ""}
        </p>
      </div>

      {query && shown.length === 0 ? (
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
          <p className="text-black/60">No drinks found for “{typed.trim()}”.</p>
          <button
            type="button"
            onClick={() => setTyped("")}
            className="mt-4 rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Show all drinks
          </button>
        </div>
      ) : (
        <DrinksMenu groups={shown} />
      )}
    </div>
  );
}