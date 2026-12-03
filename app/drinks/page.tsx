import type { Metadata } from "next";
import CategoryGrid from "@/components/CategoryGrid";
import PageBanner from "@/components/PageBanner";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Drinks",
  description: "Browse whisky, vodka, brandy, gin, beer, cider and wine, with prices.",
};

export default async function DrinksPage() {
  const products = await getProducts();

  return (
    <main>
      <PageBanner
        eyebrow="The Bar"
        title="Our Drinks"
        subtitle="Choose a category to see every bottle and its price."
      />
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <CategoryGrid products={products} />
      </section>
    </main>
  );
}