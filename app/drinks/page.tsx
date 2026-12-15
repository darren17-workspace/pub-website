import type { Metadata } from "next";
import { Suspense } from "react";
import DrinksMenu, { type DrinkGroup } from "@/components/DrinksMenu";
import PageBanner from "@/components/PageBanner";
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

  return <DrinksMenu groups={groups} />;
}

function MenuSkeleton() {
  return (
    <div aria-hidden="true" className="bg-ink">
      <div className="h-14 border-y border-gold/15" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-14 sm:grid-cols-3 sm:gap-6 sm:px-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}

export default function DrinksPage() {
  return (
    <main className="bg-ink text-white">
      <PageBanner
        eyebrow="The Bar"
        title="Our Drinks"
        subtitle="Everything on the shelf, with prices."
      />
      <Suspense fallback={<MenuSkeleton />}>
        <Menu />
      </Suspense>
      <p className="px-4 pb-8 text-center text-xs text-white/50">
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