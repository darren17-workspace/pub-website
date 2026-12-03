import CategoryTile from "./CategoryTile";
import { categories } from "@/lib/categories";
import type { Product } from "@/lib/types";

export default function CategoryGrid({ products }: { products: Product[] }) {
  const tiles = categories
    .map((category) => {
      const items = products.filter((p) => p.category === category.slug);
      return {
        category,
        count: items.length,
        fromPrice: items.length ? Math.min(...items.map((p) => p.price)) : null,
      };
    })
    .filter((tile) => tile.count > 0);

  // flex + justify-center keeps an incomplete last row centred
  return (
    <div className="flex flex-wrap justify-center gap-5">
      {tiles.map(({ category, count, fromPrice }) => (
        <div
          key={category.slug}
          className="flex w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]"
        >
          <CategoryTile category={category} count={count} fromPrice={fromPrice} />
        </div>
      ))}
    </div>
  );
}