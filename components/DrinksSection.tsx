import Link from "next/link";
import CategoryGrid from "./CategoryGrid";
import type { Product } from "@/lib/types";

export default function DrinksSection({ products }: { products: Product[] }) {
  return (
    <section id="drinks" aria-labelledby="drinks-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-black/55">The Bar</p>
        <h2 id="drinks-heading" className="mt-3 font-serif text-3xl font-bold text-forest sm:text-5xl">
          Explore our drinks
        </h2>
        <div className="mx-auto mt-4 h-px w-20 bg-gold" />
        <p className="mx-auto mt-4 max-w-xl text-black/65">
          Pick a category to see what&apos;s on the shelf and what it costs.
        </p>
      </div>

      <div className="mt-12">
        <CategoryGrid products={products} />
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/drinks"
          className="inline-flex items-center gap-2 rounded-full border border-gold bg-slate-glass px-8 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition hover:bg-ink"
        >
          Explore All Drinks <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}