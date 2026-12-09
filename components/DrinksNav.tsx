import Link from "next/link";
import { categories } from "@/lib/categories";

function pillClass(active: boolean) {
  return `block rounded-full border px-4 py-2 text-sm font-semibold transition ${
    active
      ? "border-slate-glass bg-slate-glass text-white"
      : "border-gold/50 text-forest hover:border-slate-glass hover:bg-slate-glass hover:text-white"
  }`;
}

export default function DrinksNav({ active }: { active?: string }) {
  return (
    <nav aria-label="Drink types" className="border-b border-black/10 bg-white">
      <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-4 sm:px-6">
        <li className="shrink-0">
          <Link href="/drinks" aria-current={!active ? "page" : undefined} className={pillClass(!active)}>
            All
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug} className="shrink-0">
            <Link
              href={`/drinks/${c.slug}`}
              aria-current={c.slug === active ? "page" : undefined}
              className={pillClass(c.slug === active)}
            >
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}