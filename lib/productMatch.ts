import type { Product } from "./types";

// Lower case, no accents, single spaces: "Café  Brandy" matches "cafe brandy"
function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function cleanQuery(input: string): string {
  return normalise(input).slice(0, 50);
}

// Every word typed must appear in the name, size or category name
export function matchesQuery(product: Product, categoryName: string, query: string): boolean {
  if (!query) return true;
  const text = normalise(`${product.name} ${product.size} ${categoryName}`);
  return query.split(" ").every((word) => text.includes(word));
}