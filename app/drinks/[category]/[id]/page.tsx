import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AddToCartButton from "@/components/AddToCartButton";
import MenuDrinkCard from "@/components/MenuDrinkCard";
import ProductImage from "@/components/ProductImage";
import ScrollToTop from "@/components/ScrollToTop";
import { getCategoryBySlug } from "@/lib/categories";
import { getProductById, getProductsByCategory } from "@/lib/data";
import { formatPrice } from "@/lib/format";

type Props = {
  params: Promise<{ category: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug, id } = await params;
  const product = await getProductById(id);
  if (!product || product.category !== slug) {
    return { title: "Page not found" };
  }

  return {
    title: `${product.name} ${product.size}`,
    description: `${product.name}, ${product.size}. See the price and availability.`,
  };
}

async function ProductContent({ params }: Props) {
  const { category: slug, id } = await params;

  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const product = await getProductById(id);
  // The product must exist AND belong to the category in the address
  if (!product || product.category !== category.slug) notFound();

  const priceText = formatPrice(product.price);
  const hasPrice = priceText !== "";
  const available = product.inStock && hasPrice;

  // R59.99 is drawn as a big "R59" with small raised ".99"
  const rands = Math.floor(product.price / 100);
  const cents = String(product.price % 100).padStart(2, "0");

  const related = (await getProductsByCategory(category.slug))
    .filter((p) => p.id !== product.id)
    .slice(0, 10);

  return (
    <main className="bg-cream">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold tracking-wide text-black/60 uppercase sm:text-sm">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link href="/" className="hover:text-forest hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-gold">▸</li>
            <li>
              <Link href="/drinks" className="hover:text-forest hover:underline">
                Drinks
              </Link>
            </li>
            <li aria-hidden="true" className="text-gold">▸</li>
            <li>
              <Link href={`/drinks#${category.slug}`} className="hover:text-forest hover:underline">
                {category.name}
              </Link>
            </li>
            <li aria-hidden="true" className="text-gold">▸</li>
            <li aria-current="page" className="text-forest normal-case">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Phones: picture, details, then more drinks, stacked in that order.
            Bigger screens: picture left and details right on the top row,
            then the more-drinks panel across the whole width underneath. */}
        <div className="mt-4 grid gap-6 rounded-2xl border border-gold/40 bg-white p-4 shadow-sm sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-start md:gap-x-10 md:p-8">
          {/* Picture */}
          <div className="relative aspect-square overflow-hidden rounded-xl border border-gold/40 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f3eee2_65%,#e4dcc8_100%)]">
            <ProductImage
              src={product.image}
              alt={`${product.name}, ${product.size}`}
              priority
              sizes="(min-width: 768px) 520px, 100vw"
              className={`object-contain p-8 mix-blend-multiply ${
                product.inStock ? "" : "opacity-50 grayscale"
              }`}
            />
            <span
              role="img"
              aria-label="Only for people aged 18 and over"
              className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-red-700/80 bg-white/70 text-xs font-bold text-red-700"
            >
              18+
            </span>
          </div>

          {/* Details */}
          <div className="min-w-0">
            <h1 className="font-serif text-2xl leading-tight font-bold text-forest sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-1 text-black/60">{product.size}</p>

            <div className="mt-5">
              {hasPrice ? (
                <>
                  <span className="sr-only">
                    {product.wasPrice
                      ? `Was ${formatPrice(product.wasPrice)}. Now ${priceText}`
                      : priceText}
                  </span>
                  <div aria-hidden="true">
                    {product.wasPrice && (
                      <p className="text-base text-black/50">
                        Was <span className="line-through">{formatPrice(product.wasPrice)}</span>
                      </p>
                    )}
                    <p className="flex items-baseline gap-2 font-extrabold text-forest">
                      {product.wasPrice && (
                        <span className="text-lg font-semibold text-black/60">Now</span>
                      )}
                      <span className="text-4xl sm:text-5xl">
                        R{rands}
                        <sup className="ml-0.5 text-[0.5em] font-bold">.{cents}</sup>
                      </span>
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-2xl font-bold text-black/60">Ask in store</p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {product.inStock && product.special && (
                <p className="rounded-full bg-gold px-3 py-1 text-sm font-semibold text-ink">
                  {product.special}
                </p>
              )}
              <p
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  product.inStock ? "bg-forest text-cream" : "bg-ink text-cream"
                }`}
              >
                {product.inStock ? "In stock" : "Out of stock"}
              </p>
            </div>

            <div className="mt-6 max-w-xs">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                available={available}
              />
            </div>

            <p className="mt-6 text-sm text-black/60">
              Visit us in store to buy. Prices and stock can change.
            </p>
            <p className="mt-2 text-sm text-black/60">Please drink responsibly. 18+ only.</p>
          </div>

          {/* More drinks: the full width of the card on bigger screens */}
          {related.length > 0 && (
            <section
              aria-labelledby="related-heading"
              className="min-w-0 rounded-xl border border-gold/30 bg-cream p-4 md:col-span-2 md:p-5"
            >
              <h2
                id="related-heading"
                className="mb-3 text-sm font-bold tracking-wide text-forest uppercase"
              >
                More {category.name.toLowerCase()}
              </h2>
              <ul
                role="list"
                className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pt-2 pb-3 [scrollbar-width:thin] md:gap-4"
              >
                {related.map((p) => (
                  <li key={p.id} className="w-36 shrink-0 snap-start sm:w-40 lg:w-44">
                    <MenuDrinkCard product={p} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

function Loading() {
  return (
    <div aria-hidden="true" className="bg-cream">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl bg-forest/10" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <>
      <Suspense fallback={null}>
        <ScrollToTop />
      </Suspense>
      <Suspense fallback={<Loading />}>
        <ProductContent params={params} />
      </Suspense>
    </>
  );
}