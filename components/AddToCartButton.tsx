"use client";

import { useCart } from "@/lib/cart";

type Props = {
  productId: string;
  productName: string;
  // false for out-of-stock items or items without a valid price
  available: boolean;
};

export default function AddToCartButton({
  productId,
  productName,
  available,
}: Props) {
  const { getQty, add, setQty } = useCart();
  const qty = getQty(productId);

  if (!available) {
    return (
      <button
        type="button"
        disabled
        className="w-full cursor-not-allowed rounded-lg bg-ink/15 px-3 py-2 text-sm font-semibold text-ink/50"
      >
        Unavailable
      </button>
    );
  }

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={() => add(productId)}
        aria-label={`Add ${productName} to cart`}
        className="w-full rounded-lg bg-forest px-3 py-2 text-sm font-semibold text-cream transition hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        Add to cart
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={`${productName} quantity`}
      className="flex w-full items-center justify-between rounded-lg border border-forest bg-white"
    >
      <button
        type="button"
        onClick={() => setQty(productId, qty - 1)}
        aria-label={`Remove one ${productName}`}
        className="h-9 w-10 rounded-l-lg text-lg font-semibold text-forest transition hover:bg-forest hover:text-cream focus-visible:outline-2 focus-visible:outline-forest"
      >
        −
      </button>
      <span aria-live="polite" className="text-sm font-semibold text-ink">
        {qty} in cart
      </span>
      <button
        type="button"
        onClick={() => setQty(productId, qty + 1)}
        aria-label={`Add one more ${productName}`}
        className="h-9 w-10 rounded-r-lg text-lg font-semibold text-forest transition hover:bg-forest hover:text-cream focus-visible:outline-2 focus-visible:outline-forest"
      >
        +
      </button>
    </div>
  );
}