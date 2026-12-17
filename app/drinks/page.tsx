import type { Metadata } from "next";
import { Suspense } from "react";
import DrinksBrowser from "@/components/DrinksBrowser";
import type { DrinkGroup } from "@/components/DrinksMenu";
import { categories } from "@/lib/categories";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Drinks",
  description: "Beer, brandy, cider, gin, vodka, whisky and wine, with prices.",
};

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true });

async function Menu() {
  const products = await getProducts();

  // Categories A to Z, drinks A to Z inside each, empty categories left out
  const groups: DrinkGroup[] = [...categories]
    .sort(byName)
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      products: products.filter((p) => p.category === category.slug).sort(byName),
    }))
    .filter((group) => group.products.length > 0);

  return <DrinksBrowser groups={groups} />;
}

function MenuSkeleton() {
  return (
    <div aria-hidden="true" className="bg-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="h-11 max-w-xl rounded-lg bg-forest/10" />
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-10 sm:grid-cols-3 sm:gap-6 sm:px-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-xl bg-forest/10" />
        ))}
      </div>
    </div>
  );
}

export default function DrinksPage() {
  return (
    <main className="bg-cream">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-black/55">
          The Bar
        </p>
        <h1 className="mt-2 font-serif text-4xl font-extrabold text-forest md:text-5xl">
          Our Drinks
        </h1>
        <p className="mt-2 text-black/60">Everything on the shelf, with prices.</p>
      </div>

      <Suspense fallback={<MenuSkeleton />}>
        <Menu />
      </Suspense>

      <p className="px-4 pb-8 text-center text-xs text-black/50">
        Some product photos are from{" "}
        <a href="https://world.openfoodfacts.org" className="underline">
          Open Food Facts
        </a>{" "}
        contributors,{" "}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">
          CC BY-SA
        </a>
        .
      </p>
    </main>
  );
}