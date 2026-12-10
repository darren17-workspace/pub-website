import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BrandLogo from "@/components/BrandLogo";
import DrinkCard from "@/components/DrinkCard";
import DrinksNav from "@/components/DrinksNav";
import PageBanner from "@/components/PageBanner";
import { getBrand } from "@/lib/brands";
import { categories } from "@/lib/categories";
import { getProductsByCategory } from "@/lib/data";

type Props = { params: Promise<{ category: string; brand: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand } = await params;
  return { title: getBrand(brand).name };
}

function BrandSkeleton() {
  return (
    <main>
      <div className="h-72 animate-pulse bg-ink sm:h-96" />
      <div className="h-[69px] border-b border-black/10 bg-white" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-forest/10" />
        ))}
      </div>
    </main>
  );
}

async function BrandContent({ params }: Props) {
  const { category: categorySlug, brand: brandSlug } = await params;
  const category = categories.find((c) => c.slug === categorySlug);
  if (!category) notFound();

  const products = (await getProductsByCategory(categorySlug)).filter(
    (p) => p.brand === brandSlug,
  );
  if (products.length === 0) notFound();

  const brand = getBrand(brandSlug);
  // In stock first, then cheapest first
  const sorted = [...products].sort(
    (a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price,
  );

  return (
    <main>
      <PageBanner
        eyebrow={category.name}
        title={brand.name}
        subtitle={`${sorted.length} ${sorted.length === 1 ? "drink" : "drinks"} available`}
      >
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/70">
          <Link href="/drinks" className="transition hover:text-gold">Drinks</Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/drinks/${categorySlug}`} className="transition hover:text-gold">
            {category.name}
          </Link>
        </nav>
        <div className="relative mx-auto mb-6 h-24 w-56 overflow-hidden rounded-xl bg-black/60 ring-1 ring-gold/40">
          <BrandLogo src={brand.logo} name={brand.name} mono={brand.mono} sizes="224px" padding="p-3" />
        </div>
      </PageBanner>

      <DrinksNav active={categorySlug} />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((product) => (
            <DrinkCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default function BrandPage({ params }: Props) {
  return (
    <Suspense fallback={<BrandSkeleton />}>
      <BrandContent params={params} />
    </Suspense>
  );
}