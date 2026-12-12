// Shared drink rules. Safe to use on the server and in the browser.
import { getBrand } from "./brands";
import { todaySa } from "./events";

export type ProductRow = {
  id: string;
  name: string;
  brand: string;
  category: string;
  size: string;
  price_cents: number;
  image_url: string;
  in_stock: boolean;
  pack_count: number;
  volume_ml: number | null;
  discount_cents: number | null;
  discount_ends: string | null; // "2026-12-31"
};

export type DrinkFormValues = {
  id: string;
  name: string;
  brand: string;
  category: string;
  pack: string;
  ml: string;
  price: string;
  discount: string;
  ends: string;
  inStock: boolean;
  imageUrl: string;
};

export const EMPTY_DRINK: DrinkFormValues = {
  id: "",
  name: "",
  brand: "",
  category: "",
  pack: "1",
  ml: "",
  price: "",
  discount: "",
  ends: "",
  inStock: true,
  imageUrl: "",
};

export const DRINK_ID = /^[a-z0-9-]{1,100}$/;
export const PACK_PICKS = ["1", "6", "12", "24", "36"];
export const MAX_PACK = 100;
export const MAX_ML = 20000;

// What may be typed in a money box: digits and at most 2 decimals
export const MONEY_TYPING = /^\d{0,6}(\.\d{0,2})?$/;

// "14" -> 1400, "14.99" -> 1499. Done with text, so there are no rounding errors.
export function toCents(input: string): number | null {
  const match = /^(\d{1,6})(?:[.,](\d{0,2}))?$/.exec(input.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export function wholeNumber(input: string, max: number): number | null {
  if (!/^\d{1,6}$/.test(input)) return null;
  const value = Number(input);
  return value >= 1 && value <= max ? value : null;
}

export function sizeLabel(pack: number, ml: number): string {
  return pack > 1 ? `${pack} x ${ml}ml` : `${ml}ml`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Cents off today. A discount lasts until midnight at the end of its last day.
export function activeDiscount(row: ProductRow, today: string = todaySa()): number {
  const { discount_cents, discount_ends } = row;
  return discount_cents && discount_ends && discount_ends >= today ? discount_cents : 0;
}

function moneyInput(cents: number): string {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

export function toDrinkForm(row: ProductRow): DrinkFormValues {
  const off = activeDiscount(row); // an expired discount shows as none
  return {
    id: row.id,
    name: row.name,
    brand: getBrand(row.brand).name,
    category: row.category,
    pack: String(row.pack_count),
    ml: row.volume_ml ? String(row.volume_ml) : "",
    price: moneyInput(row.price_cents),
    discount: off ? moneyInput(off) : "",
    ends: off ? (row.discount_ends ?? "") : "",
    inStock: row.in_stock,
    imageUrl: row.image_url,
  };
}