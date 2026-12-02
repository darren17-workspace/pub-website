import type { Metadata } from "next";
import { Suspense } from "react";
import ProductCard from "@/components/ProductCard";
import SearchBox from "@/components/SearchBox";
import { searchProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Search",
  description: "Search our drinks.",
};

type Props = {
  searchParams: Promise<{ q?: string | string[] }>;
};

async function Results({ searchParams }: Props) {
  const { q } = await searchParams;
  const raw = Array.isArray(q) ? q[0] : q;
  const query = (raw ?? "").replace(/\s+/g, " ").trim().slice(0, 50);

  const found = query ? await searchProducts(query) : [];
  const results = [...found].sort(
    (a, b) => Number(b.inStock) - Number(a.inStock)
  );

  return (
    <>
      <SearchBox key={query} defaultValue={query} />

      {!query ? (
        <p className="mt-10 rounded-xl bg-cream p-6 text-center text-bark">
          Type a drink name, a size or a category to search.
        </p>
      ) : results.length === 0 ? (
        <p className="mt-10 rounded-xl bg-cream p-6 text-center text-bark">
          No results for “{query}”. Try another word, or browse by category on
          the Drinks page.
        </p>
      ) : (
        <>
          <p className="mt-8 text-bark" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"} for “
            {query}”
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} fluid />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 font-serif text-4xl text-forest">Search</h1>

      <Suspense
        fallback={<p className="mt-6 text-bark">Searching…</p>}
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}