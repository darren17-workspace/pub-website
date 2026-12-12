"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setStock } from "@/app/admin/actions";
import ProductImage from "@/components/ProductImage";
import { categories } from "@/lib/categories";
import { formatPrice } from "@/lib/format";

export type DrinkListItem = {
  id: string;
  name: string;
  category: string;
  size: string;
  priceCents: number;
  offCents: number;
  inStock: boolean;
  imageUrl: string;
};

export default function AdminDrinkList({ drinks }: { drinks: DrinkListItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startChange] = useTransition();
  // The switch moves at once, then follows what the server saved
  const [shown, flip] = useOptimistic(drinks, (current, id: string) =>
    current.map((d) => (d.id === id ? { ...d, inStock: !d.inStock } : d))
  );

  function toggle(drink: DrinkListItem) {
    startChange(async () => {
      flip(drink.id);
      const result = await setStock(drink.id, !drink.inStock);
      setMessage(result.message);
    });
  }

  const wanted = query.trim().toLowerCase();
  const rows = shown.filter(
    (d) => (!category || d.category === category) && d.name.toLowerCase().includes(wanted)
  );
  const chips = [{ slug: "", name: "All" }, ...categories];

  return (
    <div className="mt-6">
      <input
        aria-label="Search drinks"
        placeholder="Search by name"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-xl border border-[#cfc2a5] bg-white px-4 py-3"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCategory(c.slug)}
            aria-pressed={category === c.slug}
            className={`rounded-full border border-black px-4 py-2 text-sm ${category === c.slug ? "bg-black text-gold" : ""}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <p role="alert" className="mt-2 min-h-5 text-sm font-semibold text-red-700">{message}</p>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-gold-soft bg-white p-8 text-center">
          No drinks match.
        </p>
      ) : (
        <ul className="divide-y divide-gold/20 rounded-2xl border border-gold-soft bg-white">
          {rows.map((drink) => (
            <li key={drink.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
              <div className="relative h-16 w-12 shrink-0">
                <ProductImage src={drink.imageUrl} alt="" sizes="48px" className="object-contain" />
              </div>
              <div className="min-w-0 flex-[1_1_200px]">
                <p className="font-semibold">{drink.name}</p>
                <p className="text-sm text-bark">{drink.size}</p>
              </div>
              {drink.offCents > 0 && (
                <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold">
                  Save {formatPrice(drink.offCents)}
                </span>
              )}
              <div className="w-28 text-right">
                {drink.offCents > 0 && (
                  <p className="text-xs text-bark line-through">Was {formatPrice(drink.priceCents)}</p>
                )}
                <p className="font-semibold">{formatPrice(drink.priceCents - drink.offCents)}</p>
              </div>
              <button
                type="button"
                onClick={() => toggle(drink)}
                disabled={pending}
                aria-pressed={drink.inStock}
                aria-label={`${drink.name}: ${drink.inStock ? "in stock" : "out of stock"}. Change`}
                className={`min-w-32 rounded-full border px-3 py-2.5 text-sm font-semibold ${
                  drink.inStock ? "border-forest bg-forest text-white" : "border-red-700 bg-white text-red-700"
                }`}
              >
                {drink.inStock ? "In stock" : "Out of stock"}
              </button>
              <a href={`/admin/products/${drink.id}`} className="px-2 py-2 font-semibold underline">
                Edit
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}