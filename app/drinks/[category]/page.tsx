import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DrinkCard from "@/components/DrinkCard";
import PageBanner from "@/components/PageBanner";
import { categories } from "@/lib/categories";
import { categoryInfo } from "@/lib/category-info";
import { getProductsByCategory } from "@/lib/data";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const found = categories.find((c) => c.slug === category);
  return { title: found ? found.name : "Drinks" };
}

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const products = await getProductsByCategory(slug);
  // In stock first, then cheapest first
  const sorted = [...products].sort(
    (a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price,
  );

  return (
    <main>
      <PageBanner
        eyebrow="Drinks"
        title={category.name}
        subtitle={categoryInfo[slug]}
      >
        <Link href="/drinks" className="mb-6 inline-block text-sm text-white/70 transition hover:text-gold">
          ← All drinks
        </Link>
      </PageBanner>

      {/* Jump between categories */}
      <nav aria-label="Drink categories" className="border-b border-black/10 bg-white">
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-4 sm:px-6">
          {categories.map((c) => {
            const active = c.slug === slug;
            return (
              <li key={c.slug} className="shrink-0">
                <Link
                  href={`/drinks/${c.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? "border-slate-glass bg-slate-glass text-white"
                      : "border-gold/50 text-forest hover:border-slate-glass hover:bg-slate-glass hover:text-white"
                  }`}
                >
                  {c.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {sorted.length === 0 ? (
          <p className="py-16 text-center text-black/60">
            Nothing here yet. Check back soon.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {sorted.map((product) => (
              <DrinkCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}