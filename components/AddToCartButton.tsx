"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

type Props = {
  productId: string;
  productName: string;
  available: boolean;
  variant?: "full" | "icon";
};

const BasketIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6" />
  </svg>
);

const TickIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l4 4 10-10" />
  </svg>
);

export default function AddToCartButton({
  productId,
  productName,
  available,
  variant = "full",
}: Props) {
  const { add, getQty } = useCart();
  const [added, setAdded] = useState(false);

  const inCart = getQty(productId);

  useEffect(() => {
    if (!added) return;
    const id = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(id);
  }, [added]);

  function handleClick() {
    if (!available) return;
    add(productId);
    setAdded(true);
  }

  const label =
    inCart > 0
      ? `Add another ${productName} to cart (${inCart} in cart)`
      : `Add ${productName} to cart`;

  const status = (
    <span className="sr-only" aria-live="polite">
      {added ? `${productName} added to cart` : ""}
    </span>
  );

  if (variant === "icon") {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          disabled={!available}
          aria-label={label}
          className={`relative flex h-10 w-10 items-center justify-center rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_16px_-6px_rgba(0,0,0,0.6)] transition duration-300 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            added
              ? "border-gold bg-gold text-ink"
              : "border-gold/60 bg-slate-glass text-white hover:bg-ink"
          }`}
        >
          {added ? <TickIcon /> : <BasketIcon />}
          {inCart > 0 && !added && (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-ink"
            >
              {inCart}
            </span>
          )}
        </button>
        {status}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={!available}
        aria-label={label}
        className={`mt-3 w-full rounded-lg px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/50 ${
          added ? "bg-gold text-ink" : "bg-forest text-cream hover:bg-ink"
        }`}
      >
        {!available
          ? "Unavailable"
          : added
            ? "Added ✓"
            : inCart > 0
              ? `Add another (${inCart} in cart)`
              : "Add to cart"}
      </button>
      {status}
    </>
  );
}