import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";

type ProductCardProps = {
  product: Product;
  fluid?: boolean;
};

export default function ProductCard({ product, fluid = false }: ProductCardProps) {
  const { id, name, category, size, price, wasPrice, special, image, inStock } = product;
  const priceText = formatPrice(price);

  return (
    // The card is no longer one big link: the image and name link to the
    // product page, and the cart button sits outside the link.
    <article
      className={`relative flex flex-col overflow-hidden rounded-xl border border-gold/40 bg-cream shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        fluid ? "w-full" : "w-44 shrink-0 sm:w-52"
      }`}
    >
      <Link
        href={`/drinks/${category}/${id}`}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
      >
        <div className="relative aspect-square bg-white">
          <ProductImage
            src={image}
            alt={`${name}, ${size}`}
            sizes="(min-width: 1024px) 220px, 50vw"
            className={`object-contain p-4 ${inStock ? "" : "opacity-40 grayscale"}`}
          />

          {inStock && special && (
            <span className="absolute left-2 top-2 max-w-[85%] truncate rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-forest">
              {special}
            </span>
          )}

          {!inStock && (
            <span className="absolute left-2 top-2 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-cream">
              Out of stock
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1 px-3 pt-3">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-forest">
            {name}
          </h3>
          <p className="text-xs text-bark">{size}</p>
        </div>
      </Link>

      <div className="flex flex-col gap-2 p-3 pt-2">
        <div>
          {wasPrice && (
            <p className="text-xs text-bark line-through">Was {formatPrice(wasPrice)}</p>
          )}
          <p className="text-base font-bold text-ink">
            {wasPrice ? "Now " : ""}
            {priceText || "Ask in store"}
          </p>
        </div>
        <AddToCartButton
          productId={id}
          productName={name}
          available={inStock && priceText !== ""}
        />
      </div>
    </article>
  );
}