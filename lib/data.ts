import { connection } from "next/server";
import type { PubEvent, Product } from "./types";
import { categories } from "./categories";
import { activeDiscount, type ProductRow } from "./drinks";
import { clockLabel, feeLabel, saDate, saTime, UUID, type EventRow } from "./events";
import { formatPrice } from "./format";
import { createPublicClient } from "./supabase/public";

// ---------- Events (from Supabase) ----------

function toEvent(r: EventRow): PubEvent {
  return {
    id: r.id,
    title: r.title,
    date: saDate(r.starts_at!),
    time: `${clockLabel(saTime(r.starts_at!))} to ${clockLabel(saTime(r.ends_at!))}`,
    location: r.venue,
    description: r.description,
    image: r.image_url || "/products/placeholder.svg",
    entryFee: feeLabel(r.entry_fee_cents),
    ticketUrl: r.ticket_url || undefined,
    ended: new Date(r.ends_at!) <= new Date(),
  };
}

// Published events that have not ended yet, soonest first
export async function getEvents(): Promise<PubEvent[]> {
  // Always fresh, so admin changes show on the next page load
  await connection();

  const { data, error } = await createPublicClient()
    .from("events")
    .select("*")
    .eq("status", "published")
    .gt("ends_at", new Date().toISOString())
    .order("starts_at");

  if (error) {
    console.error("events load failed:", error.code);
    return [];
  }
  return (data as EventRow[]).map(toEvent);
}

export async function getEventById(id: string): Promise<PubEvent | undefined> {
  await connection();
  if (!UUID.test(id)) return undefined;

  const { data, error } = await createPublicClient()
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error) console.error("event load failed:", error.code);
  return data ? toEvent(data as EventRow) : undefined;
}

// ---------- Products (from Supabase) ----------

function toProduct(r: ProductRow): Product {
  const off = activeDiscount(r); // 0 once the end date has passed
  return {
    id: r.id,
    name: r.name,
    brand: r.brand,
    category: r.category,
    size: r.size,
    price: r.price_cents - off, // what the customer pays, in cents
    wasPrice: off ? r.price_cents : undefined,
    special: off ? `Save ${formatPrice(off)}` : undefined,
    image: r.image_url,
    inStock: r.in_stock,
  };
}

async function loadProducts(): Promise<Product[]> {
  // Always fresh, so admin changes show on the next page load
  await connection();

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .order("name");

  if (error) {
    console.error("products load failed:", error.code);
    return [];
  }
  return (data as ProductRow[]).map(toProduct);
}

export async function getProducts(): Promise<Product[]> {
  return loadProducts();
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  return (await loadProducts()).filter((p) => p.category === slug);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return (await loadProducts()).find((p) => p.id === id);
}

export async function getSpecialProducts(): Promise<Product[]> {
  return (await loadProducts()).filter((p) => p.inStock && p.special);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const cleaned = query.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 50);
  if (!cleaned) return [];

  const words = cleaned.split(" ");

  return (await loadProducts()).filter((p) => {
    const categoryName = categories.find((c) => c.slug === p.category)?.name ?? "";
    const text = `${p.name} ${p.size} ${categoryName}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}