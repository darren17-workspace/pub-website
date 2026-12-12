import Link from "next/link";
import { categoryInfo } from "@/lib/category-info";
import { formatPrice } from "@/lib/format";

type Props = {
  category: { slug: string; name: string };
  count: number;
  fromPrice: number | null;
};

export default function CategoryTile({ category, count, fromPrice }: Props) {
  const tagline = categoryInfo[category.slug] ?? "Browse the range.";

  return (
    <Link
      href={`/drinks#${category.slug}`}
      className="group flex flex-1 flex-col rounded-2xl border border-gold/40 bg-cream p-7 shadow-sm transition-[background-color,border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-slate-glass hover:shadow-[0_14px_30px_-12px_rgba(0,0,0,0.55)] focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span className="text-xs font-semibold tracking-[0.3em] text-black/55 uppercase transition-colors duration-300 group-hover:text-white/70">
        {count} {count === 1 ? "item" : "items"}
      </span>
      <h3 className="mt-3 font-serif text-3xl font-bold text-forest transition-colors duration-300 group-hover:text-white">
        {category.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-black/60 transition-colors duration-300 group-hover:text-white/75">
        {tagline}
      </p>

      <div className="mt-auto flex items-center justify-between border-t border-gold/30 pt-4 text-sm transition-colors duration-300 group-hover:border-white/20">
        <span className="text-black/70 transition-colors duration-300 group-hover:text-white/80">
          {fromPrice !== null && `From ${formatPrice(fromPrice)}`}
        </span>
        <span
          aria-hidden="true"
          className="font-semibold text-forest transition duration-300 group-hover:translate-x-1 group-hover:text-gold-soft"
        >
          Browse →
        </span>
      </div>
    </Link>
  );
}