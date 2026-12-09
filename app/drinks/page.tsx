import type { Metadata } from "next";
import CategoryGrid from "@/components/CategoryGrid";
import DrinksNav from "@/components/DrinksNav";
import PageBanner from "@/components/PageBanner";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Drinks",
  description: "Whisky, vodka, brandy, gin, beer, cider and wine, with prices.",
};

export default async function DrinksPage() {
  const products = await getProducts();

  return (
    <main>
      <PageBanner
        eyebrow="The Bar"
        title="Our Drinks"
        subtitle="Pick a type of drink, then choose your brand."
      />
      <DrinksNav />
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <CategoryGrid products={products} />
      </section>
    </main>
  );
}