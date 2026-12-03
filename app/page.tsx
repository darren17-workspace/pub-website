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

export default async function Home() {
  const products = await getProducts();

  return (
    <main>
      <Hero />

      <div id="events">
        <Suspense fallback={<EventsFallback />}>
          <EventsSection />
        </Suspense>
      </div>

      <DrinksSection products={products} />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <SpecialsRow />
      </div>
    </main>
  );
}