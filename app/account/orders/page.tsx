// app/account/orders/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { sampleOrders, type OrderStatus } from "@/lib/accountSamples";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false },
};

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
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

export default function OrdersPage() {
  const orders = sampleOrders; // Later: load this customer's orders from Supabase

  return (
    <div className="mt-8 flex flex-col gap-6">
      <p className="rounded-lg border border-gold bg-cream p-3 text-sm text-ink">
        Demo data. Your real orders will appear here once accounts open.
      </p>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-gold/40 bg-cream p-8 text-center">
          <p className="font-serif text-2xl text-forest">No orders yet</p>
          <p className="mt-2 text-bark">When you order, it will show up here.</p>
          <Link href="/drinks" className="mt-6 inline-block text-forest underline">
            Browse drinks
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((order) => {
            const total = order.items.reduce(
              (sum, item) => sum + item.unitPriceCents * item.qty,
              0
            );
            const status = STATUS[order.status];
            return (
              <li
                key={order.id}
                className="rounded-xl border border-gold/40 bg-cream p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">Order {order.ref}</p>
                    <p className="text-sm text-bark">{formatDate(order.placedAt)}</p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>

                <ul className="mt-4 space-y-1 text-sm">
                  {order.items.map((item) => (
                    <li key={item.name} className="flex justify-between gap-3">
                      <span className="text-bark">
                        {item.name} × {item.qty}
                      </span>
                      <span className="shrink-0 font-semibold text-ink">
                        {formatPrice(item.unitPriceCents * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex justify-between border-t border-gold/40 pt-2 text-sm">
                  <span className="font-semibold text-ink">Items total</span>
                  <span className="font-bold text-ink">{formatPrice(total)}</span>
                </div>
                <p className="mt-3 text-xs text-bark">Delivered to: {order.address}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}