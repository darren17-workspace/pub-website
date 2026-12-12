import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "./ProductImage";

export default function DrinkCard({ product }: { product: Product }) {
  const soldOut = !product.inStock;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gold/30 bg-cream shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/5] bg-white">
        <ProductImage
          src={product.image}
          alt={product.name}
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          className={`object-contain p-6 transition-transform duration-500 group-hover:scale-105 ${
            soldOut ? "opacity-50 grayscale" : ""
          }`}
        />

        {product.special && !soldOut && (
          <span className="absolute top-3 left-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">
            {product.special}
          </span>
        )}
        {soldOut && (
          <span className="absolute top-3 left-3 rounded-full bg-slate-glass px-3 py-1 text-xs font-semibold text-white">
            Out of stock
          </span>
        )}

       {!soldOut && (
  <div className="absolute top-3 right-3 z-10">
    <AddToCartButton
      productId={product.id}
      productName={product.name}
      available={product.inStock}
      variant="icon"
    />
  </div>
)}
      </div>

      <div className="flex flex-1 flex-col gap-1 border-t border-gold/20 p-5">
        <h3 className="font-serif text-lg leading-snug font-bold text-forest">{product.name}</h3>
        <p className="text-sm text-black/60">{product.size}</p>
        <div className="mt-auto pt-3">
          {product.wasPrice && (
            <p className="text-sm text-black/60 line-through">Was {formatPrice(product.wasPrice)}</p>
          )}
          <p className="text-xl font-bold text-ink">
            {product.wasPrice ? "Now " : ""}
            {formatPrice(product.price)}
          </p>
        </div>
      </div>
    </article>
  );
}