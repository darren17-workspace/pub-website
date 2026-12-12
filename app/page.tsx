import { Suspense } from "react";
import EventsSection from "@/components/EventsSection";
import Hero from "@/components/Hero";
import DrinksSection from "@/components/DrinksSection";
import SpecialsRow from "@/components/SpecialsRow";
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

function DrinksFallback() {
  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="h-10 w-64 animate-pulse rounded bg-forest/10" />
        <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          <div className="aspect-square animate-pulse rounded bg-forest/10" />
          <div className="aspect-square animate-pulse rounded bg-forest/10" />
        </div>
      </div>
    </section>
  );
}

async function Drinks() {
  const products = await getProducts();
  return <DrinksSection products={products} />;
}

export default function Home() {
  return (
    <main>
      <Hero />

      <div id="events">
        <Suspense fallback={<EventsFallback />}>
          <EventsSection />
        </Suspense>
      </div>

      <Suspense fallback={<DrinksFallback />}>
        <Drinks />
      </Suspense>

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Suspense fallback={null}>
          <SpecialsRow />
        </Suspense>
      </div>
    </main>
  );
}