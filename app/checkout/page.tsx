import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutForm from "@/components/CheckoutForm";
import { getProducts } from "@/lib/data";
import { requireUser } from "@/lib/auth/requireUser";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter your delivery details to order your drinks.",
  robots: { index: false },
};

async function CheckoutContent() {
  // Second lock: signed-out visitors are sent to log in
  await requireUser("/checkout");

  // Today's product list. The cart itself lives in the customer's browser,
  // so the form needs this list to look up names and prices.
  const products = await getProducts();
  return <CheckoutForm products={products} />;
}

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Checkout</h1>
      <Suspense fallback={<p className="mt-8 text-bark">Loading your checkout...</p>}>
        <CheckoutContent />
      </Suspense>
    </main>
  );
}