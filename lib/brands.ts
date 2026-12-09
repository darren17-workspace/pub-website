import type { Product } from "./types";

export type Brand = {
  slug: string;
  name: string;
  logo: string;
  /** true = draw the logo as a white silhouette (for dark or colourful logos) */
  mono?: boolean;
};

export const brands: Brand[] = [
  { slug: "johnnie-walker", name: "Johnnie Walker", logo: "/brands/johnnie-walker.png" },
  { slug: "jameson", name: "Jameson", logo: "/brands/jameson.png" },
  { slug: "smirnoff", name: "Smirnoff", logo: "/brands/smirnoff.png" },
  { slug: "absolut", name: "Absolut", logo: "/brands/absolut.png" },
  { slug: "richelieu", name: "Richelieu", logo: "/brands/richelieu.png" },
  { slug: "klipdrift", name: "Klipdrift", logo: "/brands/klipdrift.png" },
  { slug: "gordons", name: "Gordon's", logo: "/brands/gordons.png" },
  { slug: "bombay-sapphire", name: "Bombay Sapphire", logo: "/brands/bombay-sapphire.png" },
  { slug: "castle", name: "Castle", logo: "/brands/castle.png" },
  { slug: "heineken", name: "Heineken", logo: "/brands/heineken.png" },
  { slug: "savanna", name: "Savanna", logo: "/brands/savanna.png" },
  { slug: "four-cousins", name: "Four Cousins", logo: "/brands/four-cousins.png" },
];

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// Unknown slugs still work: the name is made from the slug, the logo path is guessed
export function getBrand(slug: string): Brand {
  return (
    brands.find((b) => b.slug === slug) ?? {
      slug,
      name: titleCase(slug),
      logo: `/brands/${slug}.png`,
    }
  );
}

// Pass in the products of ONE category; returns each brand present and its drink count
export function getBrandsInCategory(products: Product[]) {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);

  return [...counts.entries()]
    .map(([slug, count]) => ({ brand: getBrand(slug), count }))
    .sort((a, b) => a.brand.name.localeCompare(b.brand.name));
}