import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import { getCategoryBySlug } from "@/lib/categories";
import { getProductById, getProductsByCategory } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";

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

  const related = (await getProductsByCategory(category.slug))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        href={`/drinks#${category.slug}`}
        className="inline-flex items-center gap-2 rounded-full border border-gold bg-ink px-5 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span aria-hidden="true">←</span> Back to all drinks
      </Link>

      <nav className="mt-5 text-sm text-bark" aria-label="Breadcrumb">
        <Link href="/drinks" className="underline">
          Drinks
        </Link>
        {" / "}
        <Link href={`/drinks#${category.slug}`} className="underline">
          {category.name}
        </Link>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-xl border border-gold/40 bg-white">
          <ProductImage
            src={product.image}
            alt={`${product.name}, ${product.size}`}
            priority
            sizes="(min-width: 768px) 480px, 100vw"
            className={`object-contain p-8 ${
              product.inStock ? "" : "opacity-40 grayscale"
            }`}
          />
        </div>

        {/* Details */}
        <div>
          <h1 className="font-serif text-3xl text-forest sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-bark">{product.size}</p>

          {product.wasPrice && (
            <p className="mt-6 text-lg text-bark line-through">
              Was {formatPrice(product.wasPrice)}
            </p>
          )}
          <p className={`text-3xl font-bold text-ink ${product.wasPrice ? "mt-1" : "mt-6"}`}>
            {product.wasPrice ? "Now " : ""}
            {priceText || "Ask in store"}
          </p>

          {product.inStock && product.special && (
            <p className="mt-3 inline-block rounded-full bg-gold px-3 py-1 text-sm font-semibold text-forest">
              {product.special}
            </p>
          )}

          <p
            className={`mt-6 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
              product.inStock ? "bg-leaf text-cream" : "bg-ink text-cream"
            }`}
          >
            {product.inStock ? "In stock" : "Out of stock"}
          </p>

          <div className="mt-6 max-w-xs">
            <AddToCartButton
              productId={product.id}
              productName={product.name}
              available={product.inStock && priceText !== ""}
            />
          </div>

          <p className="mt-6 text-sm text-bark">
            Visit us in store to buy. Prices and stock can change.
          </p>
          <p className="mt-2 text-sm text-bark">Please drink responsibly. 18+ only.</p>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-14">
          <h2 id="related-heading" className="mb-4 font-serif text-2xl text-forest">
            More {category.name.toLowerCase()}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} fluid />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={<p className="mx-auto max-w-5xl px-4 py-10 text-bark">Loading...</p>}
    >
      <ProductContent params={params} />
    </Suspense>
  );
}