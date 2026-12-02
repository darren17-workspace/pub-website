import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getSpecialProducts } from "@/lib/data";

export default async function SpecialsRow() {
  const specials = await getSpecialProducts();

  // No specials today: show nothing instead of an empty heading
  if (specials.length === 0) return null;

  return (
    <section aria-labelledby="specials-heading" className="mt-14">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 id="specials-heading" className="font-serif text-3xl text-forest">
          Specials
        </h2>
        <Link href="/drinks" className="text-sm text-bark underline">
          See all drinks
        </Link>
      </div>

      {/* Phones: sideways scroll row. Larger screens: grid */}
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {specials.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}