import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { categories, getCategoryBySlug } from "@/lib/categories";
import { getProductsByCategory } from "@/lib/data";

type Props = {
  params: Promise<{ category: string }>;
};

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "Page not found" };

  return {
    title: category.name,
    description: `Browse our ${category.name.toLowerCase()} range.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;

  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const products = await getProductsByCategory(category.slug);
  const sorted = [...products].sort(
    (a, b) => Number(b.inStock) - Number(a.inStock)
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/drinks" className="text-sm text-bark underline">
        ← All drinks
      </Link>

      <h1 className="mt-3 font-serif text-4xl text-forest">{category.name}</h1>
      <p className="mt-2 text-bark">
        {products.length} {products.length === 1 ? "item" : "items"}
      </p>

      {sorted.length === 0 ? (
        <p className="mt-10 rounded-xl bg-cream p-6 text-center text-bark">
          We have no {category.name.toLowerCase()} listed right now. Please check
          back soon.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((product) => (
            <ProductCard key={product.id} product={product} fluid />
          ))}
        </div>
      )}
    </main>
  );
}