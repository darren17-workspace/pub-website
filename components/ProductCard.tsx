import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";

type ProductCardProps = {
  product: Product;
  fluid?: boolean;
};

export default function ProductCard({ product, fluid = false }: ProductCardProps) {
  const { id, name, category, size, price, special, image, inStock } = product;
  const priceText = formatPrice(price);

  return (
    <Link
      href={`/drinks/${category}/${id}`}
      className={`group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
        fluid ? "w-full" : "w-44 shrink-0 sm:w-52"
      }`}
    >
      <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-gold/40 bg-cream shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md">
        <div className="relative aspect-square bg-white">
          <Image
            src={image}
            alt={`${name}, ${size}`}
            fill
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

        <div className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-forest">
            {name}
          </h3>
          <p className="text-xs text-bark">{size}</p>
          <p className="mt-auto pt-2 text-base font-bold text-ink">
            {priceText || "Ask in store"}
          </p>
        </div>
      </article>
    </Link>
  );
}