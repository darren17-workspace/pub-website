import { connection } from "next/server";
import type { PubEvent, Product } from "./types";
import { sampleEvents, sampleProducts } from "./sample-data";
import { categories } from "./categories";

// Today's date as YYYY-MM-DD in South African time
function today(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  });
}

// ---------- Events ----------

// All events that have not passed yet, soonest first
export async function getEvents(): Promise<PubEvent[]> {
  // Tells Next.js this must run at request time, because "today" changes
  await connection();

  const currentDay = today();

  return sampleEvents
    .filter((event) => event.date >= currentDay)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getEventById(id: string): Promise<PubEvent | undefined> {
  return sampleEvents.find((event) => event.id === id);
}

// ---------- Products ----------

export async function getProducts(): Promise<Product[]> {
  return sampleProducts;
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  return sampleProducts.filter((p) => p.category === slug);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return sampleProducts.find((p) => p.id === id);
}

export async function getSpecialProducts(): Promise<Product[]> {
  return sampleProducts.filter((p) => p.inStock && p.special);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const cleaned = query.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 50);
  if (!cleaned) return [];

  const words = cleaned.split(" ");

  return sampleProducts.filter((p) => {
    const categoryName = categories.find((c) => c.slug === p.category)?.name ?? "";
    const text = `${p.name} ${p.size} ${categoryName}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}