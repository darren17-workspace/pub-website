import Link from "next/link";
import type { Product } from "@/lib/types";
import DrinkRow from "./DrinkRow";
import MenuDrinkCard from "./MenuDrinkCard";

export type DrinkGroup = { slug: string; name: string; products: Product[] };

export default function DrinksMenu({ groups }: { groups: DrinkGroup[] }) {
  if (groups.length === 0) {
    return (
      <p className="bg-cream py-24 text-center text-black/60">
        Nothing on the menu yet. Check back soon.
      </p>
    );
  }

  return (
    <div className="bg-cream">
      {/* overflow-x-clip stops the slide-in from ever causing sideways scrolling */}
      <div id="menu" className="scroll-mt-20 overflow-x-clip pb-12">
        {groups.map((group) => (
          <section
            key={group.slug}
            id={group.slug}
            aria-labelledby={`${group.slug}-heading`}
            className="scroll-mt-20 py-6 md:py-8"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="reveal-left flex items-baseline gap-3">
                <h2
                  id={`${group.slug}-heading`}
                  className="text-lg font-bold tracking-wide text-forest uppercase sm:text-xl"
                >
                  {group.name}
                </h2>
                <Link
                  href={`/drinks/${group.slug}`}
                  className="ml-auto text-sm font-semibold text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  View all<span className="sr-only"> {group.name}</span>{" "}
                  <span aria-hidden="true" className="text-gold">▸</span>
                </Link>
              </div>

              <div className="reveal-right mt-3">
                <DrinkRow id={group.slug} label={group.name}>
                  {group.products.map((product) => (
                    <li key={product.id} className="menu-slide">
                      <MenuDrinkCard product={product} />
                    </li>
                  ))}
                </DrinkRow>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}