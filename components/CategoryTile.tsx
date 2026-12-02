import Link from "next/link";
import type { Category } from "@/lib/types";

type CategoryTileProps = {
  category: Category;
  count: number;
};

export default function CategoryTile({ category, count }: CategoryTileProps) {
  return (
    <Link
      href={`/drinks/${category.slug}`}
      className="group flex flex-col items-center justify-center rounded-xl border border-gold/40 bg-cream px-4 py-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-forest hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      <span className="font-serif text-xl text-forest group-hover:text-cream">
        {category.name}
      </span>
      <span className="mt-1 text-xs text-bark group-hover:text-sand">
        {count} {count === 1 ? "item" : "items"}
      </span>
    </Link>
  );
}