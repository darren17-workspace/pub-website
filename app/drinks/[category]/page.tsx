import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BrandTile from "@/components/BrandTile";
import DrinksNav from "@/components/DrinksNav";
import PageBanner from "@/components/PageBanner";
import { getBrandsInCategory } from "@/lib/brands";
import { categories } from "@/lib/categories";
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

function CategorySkeleton() {
  return (
    <main>
      <div className="h-64 animate-pulse bg-ink sm:h-80" />
      <div className="h-[69px] border-b border-black/10 bg-white" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 py-14 sm:grid-cols-3 sm:px-6 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[16/10] animate-pulse rounded-2xl bg-ink/80" />
        ))}
      </div>
    </main>
  );
}

async function CategoryContent({ params }: Props) {
  const { category: slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const products = await getProductsByCategory(slug);
  const brandList = getBrandsInCategory(products);

  return (
    <main>
      <PageBanner
        eyebrow="Drinks"
        title={category.name}
        subtitle="Choose a brand to see what's available."
      >
        <Link href="/drinks" className="mb-6 inline-block text-sm text-white/70 transition hover:text-gold">
          ← All drinks
        </Link>
      </PageBanner>

      <DrinksNav active={slug} />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {brandList.length === 0 ? (
          <p className="py-16 text-center text-black/60">Nothing here yet. Check back soon.</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-5">
            {brandList.map(({ brand, count }) => (
              <div
                key={brand.slug}
                className="flex w-[calc(50%-0.625rem)] sm:w-[calc(33.333%-0.834rem)] lg:w-[calc(25%-0.9375rem)]"
              >
                <BrandTile brand={brand} categorySlug={slug} count={count} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}