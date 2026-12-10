import { Suspense } from "react";
import AdminProductRow from "@/components/AdminProductRow";
import { getProducts } from "@/lib/data";

async function ProductList() {
  const products = await getProducts();

  return (
    <div className="mt-6 flex flex-col gap-4">
      {products.map((p) => (
        <AdminProductRow key={p.id} product={p} />
      ))}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <>
      <h1 className="font-serif text-3xl text-forest">Drinks</h1>
      <p className="mt-1 text-bark">
        Changes show to customers the next time a page loads.
      </p>

      <Suspense fallback={<p className="mt-6 text-bark">Loading...</p>}>
        <ProductList />
      </Suspense>
    </>
  );
}