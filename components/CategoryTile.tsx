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
      className="group flex flex-col items-center justify-center rounded-xl border border-gold/40 bg-cream px-4 py-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-glass hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      <span className="font-serif text-2xl text-forest transition-colors group-hover:text-white">
        {category.name}
      </span>
      <span className="text-sm text-black/70 transition-colors group-hover:text-white/80">
        {count} {count === 1 ? "item" : "items"}
      </span>
    </Link>
  );
}