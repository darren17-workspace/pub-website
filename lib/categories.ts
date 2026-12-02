import type { Category } from "./types";

export const categories: Category[] = [
  { slug: "whisky", name: "Whisky" },
  { slug: "vodka", name: "Vodka" },
  { slug: "brandy", name: "Brandy" },
  { slug: "gin", name: "Gin" },
  { slug: "beer", name: "Beer" },
  { slug: "cider", name: "Cider" },
  { slug: "wine", name: "Wine" },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}