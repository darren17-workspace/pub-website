import type { Metadata } from "next";
import CategoryTile from "@/components/CategoryTile";
import ProductCard from "@/components/ProductCard";
import { categories } from "@/lib/categories";
import { getProducts } from "@/lib/data";
import SearchBox from "@/components/SearchBox";

export const metadata: Metadata = {
  title: "Drinks",
  description: "Browse our full range of drinks by category.",
};

export default async function DrinksPage() {
  const products = await getProducts();

  // In-stock items first, out-of-stock items last
  const sorted = [...products].sort(
    (a, b) => Number(b.inStock) - Number(a.inStock)
  );

  // Count products per category, and skip categories with nothing in them
  const tiles = categories
    .map((category) => ({
      category,
      count: products.filter((p) => p.category === category.slug).length,
    }))
    .filter((tile) => tile.count > 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Our Drinks</h1>
      <p className="mt-2 text-bark">Browse by category or see everything below.</p>
      <div className="mt-6">
         <SearchBox />
      </div>


      {products.length === 0 ? (
        <p className="mt-10 rounded-xl bg-cream p-6 text-center text-bark">
          Our drinks list is being updated. Please check back soon.
        </p>
      ) : (
        <>
          <section aria-labelledby="categories-heading" className="mt-8">
            <h2
              id="categories-heading"
              className="mb-4 font-serif text-2xl text-forest"
            >
              Shop by category
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {tiles.map(({ category, count }) => (
                <CategoryTile key={category.slug} category={category} count={count} />
              ))}
            </div>
          </section>

          <section aria-labelledby="all-heading" className="mt-12">
            <h2 id="all-heading" className="mb-4 font-serif text-2xl text-forest">
              All drinks
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {sorted.map((product) => (
                <ProductCard key={product.id} product={product} fluid />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}