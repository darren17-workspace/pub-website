import type { Metadata } from "next";
import { Suspense } from "react";
import CartView from "@/components/CartView";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review the drinks in your cart.",
  robots: { index: false },
};

async function CartContent() {
  // Today's product list. The cart itself lives in the customer's browser,
  // so this page only needs the list to look up names, prices and photos.
  const products = await getProducts();
  return <CartView products={products} />;
}

export default function CartPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Your Cart</h1>
      <Suspense fallback={<p className="mt-8 text-bark">Loading your cart...</p>}>
        <CartContent />
      </Suspense>
    </main>
  );
}