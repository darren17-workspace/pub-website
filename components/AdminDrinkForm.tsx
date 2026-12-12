"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { saveDrink } from "@/app/admin/actions";
import { brands } from "@/lib/brands";
import { categories } from "@/lib/categories";
import {
  MAX_ML,
  MAX_PACK,
  MONEY_TYPING,
  PACK_PICKS,
  sizeLabel,
  toCents,
  type DrinkFormValues,
} from "@/lib/drinks";
import { latestDate, todaySa } from "@/lib/events";
import { formatPrice } from "@/lib/format";

const input =
  "w-full rounded-lg border border-[#cfc2a5] bg-white px-3 py-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-gold";
const label = "flex flex-col gap-1.5 text-sm font-semibold";

type TextKey = Exclude<keyof DrinkFormValues, "inStock">;

export default function AdminDrinkForm({ initial }: { initial: DrinkFormValues }) {
  const [state, formAction, saving] = useActionState(saveDrink, { message: "" });
  const [values, setValues] = useState(initial);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function put(key: TextKey, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  // Only money with up to 2 decimals can be typed. A comma becomes a point.
  function money(key: "price" | "discount", typed: string) {
    const value = typed.replace(",", ".");
    if (MONEY_TYPING.test(value)) put(key, value);
  }

  function whole(key: "pack" | "ml", typed: string, max: number) {
    if (/^\d*$/.test(typed) && Number(typed) <= max) put(key, typed);
  }

  function submit(event: React.SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const price = toCents(values.price) ?? 0;
  const off = toCents(values.discount) ?? 0;
  const tooBig = off > 0 && off >= price;
  const discounted = off > 0 && !tooBig;
  const pastDate = discounted && values.ends !== "" && values.ends < todaySa();
  const warning = tooBig
    ? "The discount must be less than the price."
    : pastDate
      ? "That end date has passed."
      : "";
  const picture = preview || values.imageUrl;

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <input type="hidden" name="id" value={initial.id} />

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4 rounded-2xl border border-gold-soft bg-white p-6 shadow-sm">
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gold p-5 text-center">
            <span className="font-semibold">{picture ? "Change picture" : "Choose a picture"}</span>
            <span className="text-sm">JPG, PNG or WebP, up to 2 MB</span>
            <input
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setPreview(file ? URL.createObjectURL(file) : "");
              }}
              className="max-w-full text-sm"
            />
          </label>

          <label className={label}>
            Name
            <input className={input} name="name" value={values.name} onChange={(e) => put("name", e.target.value)} maxLength={100} />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              Brand
              <input className={input} name="brand" list="brand-list" value={values.brand} onChange={(e) => put("brand", e.target.value)} maxLength={60} />
              <datalist id="brand-list">
                {brands.map((b) => (
                  <option key={b.slug} value={b.name} />
                ))}
              </datalist>
            </label>
            <label className={label}>
              Category
              <select className={input} name="category" value={values.category} onChange={(e) => put("category", e.target.value)}>
                <option value="">Choose...</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </label>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold">Size</legend>
            <div className="mt-2 flex items-center gap-3">
              <input
                aria-label="Number in the pack"
                name="pack"
                inputMode="numeric"
                value={values.pack}
                onChange={(e) => whole("pack", e.target.value, MAX_PACK)}
                className="h-20 w-20 rounded-lg border border-[#cfc2a5] text-center text-2xl font-semibold"
              />
              <span aria-hidden="true" className="text-xl">x</span>
              <input
                aria-label="Millilitres in each"
                name="ml"
                inputMode="numeric"
                placeholder="750"
                value={values.ml}
                onChange={(e) => whole("ml", e.target.value, MAX_ML)}
                className="h-20 w-40 rounded-lg border border-[#cfc2a5] text-center text-2xl"
              />
              <span>ml</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {PACK_PICKS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => put("pack", n)}
                  aria-pressed={values.pack === n}
                  className={`min-w-12 rounded-lg border border-black px-3 py-2 ${values.pack === n ? "bg-black text-gold" : "bg-white"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              Price
              <input className={input} name="price" inputMode="decimal" value={values.price} onChange={(e) => money("price", e.target.value)} />
            </label>
            <label className={label}>
              Discount (amount off)
              <input className={input} name="discount" inputMode="decimal" placeholder="None" value={values.discount} onChange={(e) => money("discount", e.target.value)} />
            </label>
          </div>

          {off > 0 && (
            <label className={label}>
              Discount ends (required)
              <input className={input} type="date" name="ends" min={todaySa()} max={latestDate()} value={values.ends} onChange={(e) => put("ends", e.target.value)} />
            </label>
          )}

          {warning && (
            <p role="alert" className="text-sm font-semibold text-red-700">{warning}</p>
          )}

          <label className="flex items-center gap-3 py-2 text-sm font-semibold">
            <input
              type="checkbox"
              name="in_stock"
              checked={values.inStock}
              onChange={(e) => setValues((v) => ({ ...v, inStock: e.target.checked }))}
              className="h-5 w-5 accent-forest"
            />
            In stock
          </label>
        </div>

        <aside className="flex-[1_1_260px] lg:sticky lg:top-24">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]">What customers see</p>
          <div className="overflow-hidden rounded-2xl border border-gold bg-black text-[#f5f5f5]">
            <div className="flex aspect-square items-center justify-center bg-white text-sm text-black">
              {picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={picture} alt="Drink preview" className="h-full w-full object-contain p-4" />
              ) : (
                "Drink picture"
              )}
            </div>
            <div className="flex flex-col gap-1.5 break-words p-5">
              {discounted && (
                <p className="self-start rounded-full bg-gold px-3 py-1 text-xs font-semibold text-black">
                  Save {formatPrice(off)}
                </p>
              )}
              <p className="font-serif text-2xl">{values.name || "Drink name"}</p>
              <p className="text-sm text-neutral-300">
                {values.ml ? sizeLabel(Number(values.pack) || 1, Number(values.ml)) : "Size"}
              </p>
              {discounted && (
                <p className="text-sm text-neutral-400 line-through">Was {formatPrice(price)}</p>
              )}
              <p className="text-2xl font-semibold">
                {discounted ? `Now ${formatPrice(price - off)}` : formatPrice(price)}
              </p>
              {!values.inStock && <p className="text-sm text-red-300">Out of stock</p>}
            </div>
          </div>
        </aside>
      </div>

      <p role="alert" className="mt-4 min-h-6 text-sm font-semibold text-red-700">{state.message}</p>

      <div className="mt-2 flex justify-end border-t border-gold-soft pt-5">
        <button type="submit" disabled={saving || !!warning} className="rounded-lg border border-gold bg-black px-8 py-3 font-semibold text-gold disabled:opacity-50">
          {saving ? "Saving..." : "Save drink"}
        </button>
      </div>
    </form>
  );
}