import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { formatPrice } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false },
};

type OrderRow = {
  id: string;
  ref: string;
  created_at: string;
  status: string;
  delivery_address: string;
  order_items: { product_name: string; qty: number; unit_price_cents: number }[];
};

const STATUS: Record<string, { label: string; className: string }> = {
  new: { label: "Received", className: "border-gold bg-white text-ink" },
  confirmed: { label: "Confirmed", className: "border-forest bg-white text-forest" },
  out_for_delivery: { label: "On the way", className: "border-forest bg-forest text-cream" },
  delivered: { label: "Delivered", className: "border-forest/40 bg-cream text-bark" },
  cancelled: { label: "Cancelled", className: "border-red-700 bg-white text-red-700" },
};

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Johannesburg",
  }).format(new Date(iso));
}

async function OrderList() {
  await connection();

  // The customer comes from the session, never from the browser
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login?next=/account/orders");

  const { data, error } = await createAdminClient()
    .from("orders")
    .select(
      "id, ref, created_at, status, delivery_address, order_items(product_name, qty, unit_price_cents)"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("orders load failed:", error.code);
    return (
      <p role="alert" className="rounded-lg border border-red-700 bg-white p-3 text-sm text-red-700">
        We could not load your orders. Please refresh the page.
      </p>
    );
  }

  const orders = (data ?? []) as unknown as OrderRow[];

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-gold/40 bg-cream p-8 text-center">
        <p className="font-serif text-2xl text-forest">No orders yet</p>
        <p className="mt-2 text-bark">When you order, it will show up here.</p>
        <Link href="/drinks" className="mt-6 inline-block text-forest underline">
          Browse drinks
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-4">
        {orders.map((order) => {
          const items = order.order_items ?? [];
          const total = items.reduce((sum, item) => sum + item.unit_price_cents * item.qty, 0);
          const status = STATUS[order.status] ?? STATUS.new;
          return (
            <li key={order.id} className="rounded-xl border border-gold/40 bg-cream p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">Order {order.ref}</p>
                  <p className="text-sm text-bark">{formatDate(order.created_at)}</p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
                >
                  {status.label}
                </span>
              </div>

              <ul className="mt-4 space-y-1 text-sm">
                {items.map((item, i) => (
                  <li key={`${item.product_name}-${i}`} className="flex justify-between gap-3">
                    <span className="text-bark">
                      {item.product_name} &times; {item.qty}
                    </span>
                    <span className="shrink-0 font-semibold text-ink">
                      {formatPrice(item.unit_price_cents * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex justify-between border-t border-gold/40 pt-2 text-sm">
                <span className="font-semibold text-ink">Items total</span>
                <span className="font-bold text-ink">{formatPrice(total)}</span>
              </div>
              <p className="mt-3 text-xs text-bark">Delivered to: {order.delivery_address}</p>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-bark">
        Prices are what they were when you ordered. Delivery is not included.
      </p>
    </>
  );
}

export default function OrdersPage() {
  return (
    <div className="mt-8 flex flex-col gap-6">
      <Suspense fallback={<p className="text-bark">Loading your orders...</p>}>
        <OrderList />
      </Suspense>
    </div>
  );
}