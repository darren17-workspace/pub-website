"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { saveDrink } from "@/app/admin/actions";
import { lookupBarcode } from "@/app/admin/barcodeActions";
import BarcodeScanner from "@/components/BarcodeScanner";
import { isValidBarcode } from "@/lib/barcode";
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
const button = "rounded-lg border border-black px-4 py-2 text-sm font-semibold disabled:opacity-50";

type TextKey = Exclude<keyof DrinkFormValues, "inStock">;

export default function AdminDrinkForm({ initial }: { initial: DrinkFormValues }) {
  const [state, formAction, saving] = useActionState(saveDrink, { message: "" });
  const [values, setValues] = useState(initial);
  const [preview, setPreview] = useState("");
  const [remote, setRemote] = useState(""); // picture found online
  const [camera, setCamera] = useState(false);
  const [looking, setLooking] = useState(false);
  const [note, setNote] = useState("");
  // Lets us ignore the answer for a barcode that has since changed
  const latest = useRef(0);
  // What the last scan filled in, so a new scan may replace it
  const filled = useRef({ name: "", category: "", pack: "", ml: "" });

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

  function changeBarcode(typed: string) {
    if (!/^\d{0,14}$/.test(typed)) return;
    latest.current++;
    setLooking(false);
    setRemote("");
    setNote("");
    put("barcode", typed);
  }

  async function lookUp(code: string) {
    if (!isValidBarcode(code)) {
      setNote("That barcode number is not valid. Check the digits.");
      return;
    }
    const turn = ++latest.current;
    setLooking(true);
    setRemote("");
    setNote("");

    try {
      const result = await lookupBarcode(code, initial.id);
      if (turn !== latest.current) return;
      if (!result.ok) {
        setNote(result.message);
        return;
      }

      // Fill empty fields, or ones the last scan filled. Typed text stays.
      const before = filled.current;
      filled.current = result;
      setValues((v) => ({
        ...v,
        name: !v.name || v.name === before.name ? result.name : v.name,
        category: !v.category || v.category === before.category ? result.category : v.category,
        pack: !v.pack || v.pack === "1" || v.pack === before.pack ? result.pack || "1" : v.pack,
        ml: !v.ml || v.ml === before.ml ? result.ml : v.ml,
      }));
      if (!initial.imageUrl) setRemote(result.image);
      setNote("Found. Check the details, then add the price.");
    } catch {
      if (turn === latest.current) setNote("The lookup failed. Type the details in.");
    } finally {
      if (turn === latest.current) setLooking(false);
    }
  }

  function scanned(code: string) {
    setCamera(false);
    changeBarcode(code);
    void lookUp(code);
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
  const picture = preview || remote || values.imageUrl;

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <input type="hidden" name="id" value={initial.id} />
      <input type="hidden" name="remote_image" value={remote} />

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4 rounded-2xl border border-gold-soft bg-white p-6 shadow-sm">
          <label className={label}>
            Barcode
            <input
              className={input}
              name="barcode"
              inputMode="numeric"
              placeholder="Scan or type the number"
              value={values.barcode}
              onChange={(e) => changeBarcode(e.target.value)}
              onKeyDown={(e) => {
                // USB scanners press Enter: look up instead of saving
                if (e.key === "Enter") {
                  e.preventDefault();
                  void lookUp(values.barcode);
                }
              }}
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} onClick={() => setCamera((on) => !on)}>
              {camera ? "Close camera" : "Scan with camera"}
            </button>
            <button type="button" className={button} disabled={!values.barcode || looking} onClick={() => void lookUp(values.barcode)}>
              {looking ? "Looking..." : "Look up"}
            </button>
          </div>

          {camera && <BarcodeScanner onFound={scanned} />}

          <p role="status" className="min-h-5 text-sm font-semibold">{note}</p>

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
                if (file) setRemote("");
              }}
              className="max-w-full text-sm"
            />
          </label>

          {remote && (
            <button type="button" className={`${button} self-start`} onClick={() => setRemote("")}>
              Remove online picture
            </button>
          )}

          <label className={label}>
            Name
            <input className={input} name="name" value={values.name} onChange={(e) => put("name", e.target.value)} maxLength={100} />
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
        <button type="submit" disabled={saving || looking || !!warning} className="rounded-lg border border-gold bg-black px-8 py-3 font-semibold text-gold disabled:opacity-50">
          {saving ? "Saving..." : "Save drink"}
        </button>
      </div>
    </form>
  );
}