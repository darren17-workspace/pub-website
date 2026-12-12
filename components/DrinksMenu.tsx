import type { Product } from "@/lib/types";
import DrinkChips from "./DrinkChips";
import DrinkRow from "./DrinkRow";
import MenuDrinkCard from "./MenuDrinkCard";

export type DrinkGroup = { slug: string; name: string; products: Product[] };

export default function DrinksMenu({ groups }: { groups: DrinkGroup[] }) {
  if (groups.length === 0) {
    return (
      <p className="bg-ink py-24 text-center text-white/60">
        Nothing on the menu yet. Check back soon.
      </p>
    );
  }

  return (
    <div className="bg-ink bg-[radial-gradient(60rem_28rem_at_50%_0%,rgba(91,58,158,0.22),transparent_70%)]">
      <DrinkChips chips={groups.map(({ slug, name }) => ({ slug, name }))} />

      {/* overflow-x-clip stops the slide-in from ever causing sideways scrolling,
          and (unlike overflow-hidden) it does not break the sticky titles */}
      <div id="menu" className="menu-anchor overflow-x-clip pb-20">
        {groups.map((group, g) => (
          <section
            key={group.slug}
            id={group.slug}
            aria-labelledby={`${group.slug}-heading`}
            className="menu-anchor relative isolate py-10 md:py-14"
          >
            {/* Giant outlined word behind the section, drifting slower than the cards */}
            <span
              aria-hidden="true"
              className="drift pointer-events-none absolute top-6 right-0 -z-10 font-serif leading-none font-extrabold text-transparent uppercase select-none"
              style={{
                fontSize: "clamp(6rem, 22vw, 15rem)",
                WebkitTextStroke: "1px rgba(212, 162, 76, 0.16)",
              }}
            >
              {group.name}
            </span>

            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="menu-title z-20 py-2 md:sticky md:rounded-2xl md:border md:border-gold/20 md:bg-ink/85 md:px-5 md:backdrop-blur-md">
                <div className="reveal-left flex items-baseline gap-4">
                  <span className="font-serif text-lg text-gold/80 italic">
                    {String(g + 1).padStart(2, "0")}
                  </span>
                  <h2
                    id={`${group.slug}-heading`}
                    className="font-serif text-3xl font-bold text-white md:text-5xl"
                  >
                    {group.name}
                  </h2>
                  <span className="h-px flex-1 self-center bg-gradient-to-r from-gold/60 to-transparent" />
                  <span className="text-xs font-semibold tracking-[0.25em] text-white/60 uppercase">
                    {group.products.length} {group.products.length === 1 ? "drink" : "drinks"}
                  </span>
                </div>
              </div>

              <div className="reveal-right mt-6">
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