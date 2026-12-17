import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "./ProductImage";

export default function MenuDrinkCard({ product }: { product: Product }) {
  const { id, name, category, size, price, wasPrice, special, image, inStock } = product;
  const priceText = formatPrice(price);
  const hasPrice = priceText !== "" && Number.isFinite(price) && price >= 0;
  const available = inStock && hasPrice;

  // R59.99 is drawn as a big "R59" with small raised ".99", like Shoprite
  const rands = Math.floor(price / 100);
  const cents = String(price % 100).padStart(2, "0");

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-gold/40 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_18px_36px_-18px_rgba(20,83,45,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        href={`/drinks/${category}/${id}`}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
      >
        {/* Soft light behind the bottle. multiply hides the photo's white box. */}
        <div className="relative aspect-square overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f3eee2_65%,#e4dcc8_100%)]">
          <ProductImage
            src={image}
            alt={`${name}, ${size}`}
            sizes="(min-width:1024px) 16vw, (min-width:640px) 28vw, 42vw"
            className={`object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none ${
              inStock ? "" : "opacity-50 grayscale"
            }`}
          />

          {inStock && special && (
            <span className="absolute top-2 left-2 max-w-[60%] truncate rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-ink">
              {special}
            </span>
          )}
          {!inStock && (
            <span className="absolute top-2 left-2 rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">
              Out of stock
            </span>
          )}

          {/* Age notice, drawn here (not copied from anyone) */}
          <span
            role="img"
            aria-label="Only for people aged 18 and over"
            className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full border border-red-700/80 bg-white/70 text-[10px] font-bold text-red-700"
          >
            18+
          </span>
        </div>

        <div className="flex flex-1 flex-col p-3">
          <h3 className="line-clamp-2 text-xs leading-snug font-semibold text-forest sm:text-sm">
            {name}
          </h3>
          <p className="mt-0.5 text-xs text-black/55">{size}</p>

          {/* Pushed to the bottom, so prices line up across the row */}
          <div className="mt-auto pt-3">
            {hasPrice ? (
              <>
                <span className="sr-only">
                  {wasPrice ? `Was ${formatPrice(wasPrice)}. Now ${priceText}` : priceText}
                </span>
                <div aria-hidden="true">
                  {wasPrice && (
                    <p className="text-[11px] text-black/45">
                      Was <span className="line-through">{formatPrice(wasPrice)}</span>
                    </p>
                  )}
                  <p
                    className={`flex items-baseline gap-1.5 leading-tight font-extrabold ${
                      inStock ? "text-forest" : "text-black/35"
                    }`}
                  >
                    {wasPrice && (
                      <span className="text-xs font-semibold text-black/60">Now</span>
                    )}
                    <span className="text-xl sm:text-2xl">
                      R{rands}
                      <sup className="ml-px text-[0.5em] font-bold">.{cents}</sup>
                    </span>
                  </p>
                </div>
              </>
            ) : (
              <p className="text-base font-bold text-black/50">Ask in store</p>
            )}
          </div>
        </div>
      </Link>

      {/* Outside the link, so tapping it adds to the cart instead of opening the page */}
      {available && (
        <div className="absolute top-2 right-2 z-10">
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