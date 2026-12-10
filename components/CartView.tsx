"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/useAuth";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import OutlineButton from "@/components/OutlineButton";
import ProductImage from "@/components/ProductImage";

// Used to find out when we're running in the browser (not on the server)
const noopSubscribe = () => () => {};

export default function CartView({ products }: { products: Product[] }) {
  const { lines, setQty, remove } = useCart();
  const auth = useAuth();

  // false while the server renders, true once the browser has taken over.
  // This stops the page flashing "empty" before the saved cart is read.
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const byId = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products]
  );

  // Match each saved line (id + quantity) with today's product data
  const rows = useMemo(
    () =>
      lines.map((line) => {
        const product = byId.get(line.id);
        const orderable =
          !!product &&
          product.inStock &&
          Number.isFinite(product.price) &&
          product.price >= 0;
        return { line, product, orderable };
      }),
    [lines, byId]
  );

  let totalCents = 0;
  let itemCount = 0;
  for (const row of rows) {
    if (row.orderable && row.product) {
      totalCents += row.product.price * row.line.qty;
      itemCount += row.line.qty;
    }
  }
  const hasProblem = rows.some((row) => !row.orderable);

  if (!ready) {
    return <p className="mt-8 text-bark">Loading your cart...</p>;
  }

  if (rows.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-gold/40 bg-cream p-8 text-center">
        <p className="font-serif text-2xl text-forest">Your cart is empty</p>
        <p className="mt-2 text-bark">Pick a few drinks and they will show up here.</p>
        <div className="mt-6">
          <OutlineButton href="/drinks" variant="dark">
            Browse drinks
          </OutlineButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem] md:items-start">
      <div>
        {hasProblem && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-gold bg-cream p-3 text-sm text-ink"
          >
            Some items can&apos;t be ordered right now. They are not included in
            the total. Remove them to continue.
          </p>
        )}

        <ul className="flex flex-col gap-4">
          {rows.map(({ line, product, orderable }) => (
            <li
              key={line.id}
              className="flex gap-4 rounded-xl border border-gold/40 bg-cream p-4"
            >
              <div className="relative h-24 w-20 shrink-0 rounded-lg bg-white sm:h-28 sm:w-24">
                {product && (
                  <ProductImage
                    src={product.image}
                    alt={`${product.name}, ${product.size}`}
                    sizes="96px"
                    className={`object-contain p-2 ${orderable ? "" : "opacity-40 grayscale"}`}
                  />
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {product ? (
                      <Link
                        href={`/drinks/${product.category}/${product.id}`}
                        className="font-semibold leading-snug text-forest hover:underline"
                      >
                        {product.name}
                      </Link>
                    ) : (
                      <p className="font-semibold text-ink">
                        Item no longer available
                      </p>
                    )}
                    {product && <p className="text-xs text-bark">{product.size}</p>}
                    {product && orderable && (
                      <p className="mt-1 text-sm text-bark">
                        {formatPrice(product.price)} each
                      </p>
                    )}
                    {product && !orderable && (
                      <p className="mt-1 text-sm font-semibold text-ink">
                        Out of stock
                      </p>
                    )}
                  </div>

                  {product && orderable && (
                    <p className="shrink-0 font-bold text-ink">
                      {formatPrice(product.price * line.qty)}
                    </p>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3">
                  {orderable && product ? (
                    <div
                      role="group"
                      aria-label={`${product.name} quantity`}
                      className="flex items-center rounded-lg border border-forest bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty - 1)}
                        aria-label={`Remove one ${product.name}`}
                        className="h-9 w-10 rounded-l-lg text-lg font-semibold text-forest transition hover:bg-forest hover:text-cream focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        &minus;
                      </button>
                      <span
                        aria-live="polite"
                        className="min-w-8 text-center text-sm font-semibold text-ink"
                      >
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty + 1)}
                        aria-label={`Add one more ${product.name}`}
                        className="h-9 w-10 rounded-r-lg text-lg font-semibold text-forest transition hover:bg-forest hover:text-cream focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={() => remove(line.id)}
                    aria-label={`Remove ${product ? product.name : "this item"} from cart`}
                    className="text-sm text-forest underline hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside
        aria-labelledby="summary-heading"
        className="rounded-xl border border-gold/40 bg-cream p-5 md:sticky md:top-28"
      >
        <h2 id="summary-heading" className="font-serif text-2xl text-forest">
          Order summary
        </h2>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-bark">
              Items ({itemCount})
            </dt>
            <dd className="font-semibold text-ink">{formatPrice(totalCents)}</dd>
          </div>
          <div className="flex justify-between border-t border-gold/40 pt-2 text-base">
            <dt className="font-semibold text-ink">Subtotal</dt>
            <dd className="font-bold text-ink">{formatPrice(totalCents)}</dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-bark">
          Delivery is not included. Special offers are not applied yet.
        </p>

        {hasProblem || itemCount === 0 ? (
          <button
            type="button"
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-lg bg-ink/15 px-3 py-3 text-sm font-semibold text-ink/50"
          >
            Remove unavailable items to continue
          </button>
        ) : auth.status === "signedIn" ? (
          <Link
            href="/checkout"
            className="mt-5 block w-full rounded-lg bg-forest px-3 py-3 text-center text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Go to checkout
          </Link>
        ) : auth.status === "signedOut" ? (
          <>
            <Link
              href="/login?next=/checkout"
              className="mt-5 block w-full rounded-lg bg-forest px-3 py-3 text-center text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              Sign in to checkout
            </Link>
            <p className="mt-2 text-xs text-bark">
              You need an account to order alcohol. Your cart will still be here
              after you sign in.
            </p>
          </>
        ) : (
          <button
            type="button"
            disabled
            aria-busy="true"
            className="mt-5 w-full cursor-not-allowed rounded-lg bg-ink/15 px-3 py-3 text-sm font-semibold text-ink/50"
          >
            Checking sign-in...
          </button>
        )}

        <Link
          href="/drinks"
          className="mt-4 block text-center text-sm text-forest underline"
        >
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}