import Link from "next/link";
import type { Brand } from "@/lib/brands";
import BrandLogo from "./BrandLogo";

export default function BrandTile({
  brand,
  categorySlug,
  count,
}: {
  brand: Brand;
  categorySlug: string;
  count: number;
}) {
  return (
    <Link
      href={`/drinks/${categorySlug}/${brand.slug}`}
      className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-gold/30 bg-black shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_30px_-12px_rgba(212,162,76,0.35)] focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-[16/10]">
        <BrandLogo
          src={brand.logo}
          name={brand.name}
          mono={brand.mono}
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex items-center justify-between border-t border-gold/20 px-5 py-3 text-sm">
        <span className="text-white/75">
          {count} {count === 1 ? "drink" : "drinks"}
        </span>
        <span
          aria-hidden="true"
          className="font-semibold text-gold-soft transition duration-300 group-hover:translate-x-1"
        >
          View →
        </span>
      </div>
    </Link>
  );
}