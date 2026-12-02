import { Suspense } from "react";
import EventsSection from "@/components/EventsSection";
import Hero from "@/components/Hero";
import CategoryTile from "@/components/CategoryTile";
import SpecialsRow from "@/components/SpecialsRow";
import { categories } from "@/lib/categories";
import { getProducts } from "@/lib/data";

function EventsFallback() {
  return (
    <section className="bg-cream px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="h-10 w-64 animate-pulse rounded bg-forest/10" />
        <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          <div className="aspect-[3/4] animate-pulse bg-forest/10" />
          <div className="aspect-[3/4] animate-pulse bg-forest/10" />
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  const products = await getProducts();

  // One tile per category, skipping categories with no products
  const tiles = categories
    .map((category) => ({
      category,
      count: products.filter((p) => p.category === category.slug).length,
    }))
    .filter((tile) => tile.count > 0);

  return (
    <main>
      <Hero />

      {/* Target for the hero's scroll arrow */}
      <div id="events">
        <Suspense fallback={<EventsFallback />}>
          <EventsSection />
        </Suspense>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <section aria-labelledby="categories-heading" className="mt-14">
          <h2
            id="categories-heading"
            className="mb-4 font-serif text-3xl text-forest"
          >
            Shop by category
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {tiles.map(({ category, count }) => (
              <CategoryTile
                key={category.slug}
                category={category}
                count={count}
              />
            ))}
          </div>
        </section>

        <SpecialsRow />
      </div>
    </main>
  );
}