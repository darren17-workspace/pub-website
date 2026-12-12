import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminDrinkList, { type DrinkListItem } from "@/components/AdminDrinkList";
import { activeDiscount, type ProductRow } from "@/lib/drinks";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

async function DrinkListLoader() {
  await connection();
  if (!(await requireAdmin())) notFound();

  const { data, error } = await createAdminClient()
    .from("products")
    .select("*")
    .order("name");

  if (error) {
    console.error("admin products load failed:", error.code);
    return (
      <p className="mt-6 font-semibold text-red-700">
        Could not load the drinks. Please refresh.
      </p>
    );
  }

  const drinks: DrinkListItem[] = (data as ProductRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    size: row.size,
    priceCents: row.price_cents,
    offCents: activeDiscount(row), // 0 once the end date has passed
    inStock: row.in_stock,
    imageUrl: row.image_url,
  }));

  return <AdminDrinkList drinks={drinks} />;
}

export default function AdminProductsPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-bold text-forest">Drinks</h1>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-gold"
        >
          Add a drink
        </Link>
      </div>
      <p className="mt-1 text-bark">
        Changes show to customers the next time a page loads.
      </p>

      <Suspense fallback={<p className="mt-6 text-bark">Loading...</p>}>
        <DrinkListLoader />
      </Suspense>
    </>
  );
}