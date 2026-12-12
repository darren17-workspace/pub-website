import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "./ProductImage";

export default function MenuDrinkCard({ product }: { product: Product }) {
  const { id, name, category, size, price, wasPrice, special, image, inStock } = product;
  const priceText = formatPrice(price);
  const available = inStock && priceText !== "";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gold/20 bg-[#130e1d] transition duration-300 hover:-translate-y-1.5 hover:border-gold/70 hover:shadow-[0_22px_44px_-20px_rgba(212,162,76,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        href={`/drinks/${category}/${id}`}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
      >
        {/* Soft light behind the bottle. multiply hides the photo's white box. */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#ece6d8_65%,#d6cdb8_100%)]">
          <ProductImage
            src={image}
            alt={`${name}, ${size}`}
            sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
            className={`object-contain p-6 mix-blend-multiply transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none ${
              inStock ? "" : "opacity-50 grayscale"
            }`}
          />

          {inStock && special && (
            <span className="absolute top-3 left-3 max-w-[60%] truncate rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">
              {special}
            </span>
          )}
          {!inStock && (
            <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
              Out of stock
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
          <h3 className="line-clamp-2 font-serif text-base leading-snug font-bold text-white sm:text-lg">
            {name}
          </h3>
          <p className="text-xs text-white/55 sm:text-sm">{size}</p>
          <div className="mt-auto pt-3">
            {wasPrice && (
              <p className="text-xs text-white/45 line-through sm:text-sm">
                Was {formatPrice(wasPrice)}
              </p>
            )}
            <p
              className={`text-lg font-bold sm:text-xl ${
                inStock ? "text-gold" : "text-white/40"
              }`}
            >
              {wasPrice ? "Now " : ""}
              {priceText || "Ask in store"}
            </p>
          </div>
        </div>
      </Link>

      {/* Outside the link, so tapping it adds to the cart instead of opening the page */}
      {available && (
        <div className="absolute top-3 right-3 z-10">
          <AddToCartButton
            productId={id}
            productName={name}
            available={available}
            variant="icon"
          />
        </div>
      )}
    </article>
  );
}