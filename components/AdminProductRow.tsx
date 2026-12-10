"use client";

import { useActionState } from "react";
import { saveProduct, type SaveState } from "@/app/admin/actions";
import ProductImage from "@/components/ProductImage";
import type { Product } from "@/lib/types";

const initial: SaveState = { ok: false, message: "" };

export default function AdminProductRow({ product }: { product: Product }) {
  const [state, action, pending] = useActionState(saveProduct, initial);
  const rands = (product.price / 100).toFixed(2);

  return (
    <form
      action={action}
      className="flex flex-col gap-4 rounded-xl border border-gold/40 bg-cream p-4 sm:flex-row"
    >
      <input type="hidden" name="id" value={product.id} />

      <div className="relative h-28 w-24 shrink-0 rounded-lg bg-white">
        <ProductImage
          src={product.image}
          alt={product.name}
          sizes="96px"
          className="object-contain p-2"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <p className="font-semibold text-forest">
          {product.name} <span className="text-sm font-normal text-bark">{product.size}</span>
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-ink">
            Price (rands)
            <input
              name="price"
              defaultValue={rands}
              inputMode="decimal"
              className="mt-1 w-full rounded-lg border border-forest/40 bg-white px-3 py-2"
            />
          </label>
          <label className="text-sm text-ink">
            Special (optional)
            <input
              name="special"
              defaultValue={product.special ?? ""}
              maxLength={50}
              className="mt-1 w-full rounded-lg border border-forest/40 bg-white px-3 py-2"
            />
          </label>
        </div>

        <label className="text-sm text-ink">
          New picture (JPG, PNG or WebP, max 2 MB)
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1 block w-full text-sm"
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            name="in_stock"
            defaultChecked={product.inStock}
            className="h-4 w-4 accent-forest"
          />
          In stock
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-cream hover:bg-ink disabled:opacity-50"
          >
            {pending ? "Saving..." : "Save"}
          </button>
          {state.message && (
            <p
              role="status"
              className={`text-sm ${state.ok ? "text-leaf" : "text-red-700"}`}
            >
              {state.message}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}