import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getProducts } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

function Card({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="rounded-xl border border-gold/40 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-bark">{label}</p>
      <p className="mt-2 font-serif text-3xl text-forest">{value}</p>
      {note && <p className="mt-1 text-xs text-bark">{note}</p>}
    </div>
  );
}

async function Stats() {
  await connection();

  // The layout already checks this. This keeps the orders query safe on its own.
  if (!(await requireAdmin())) return null;

  // Start of today in South African time (UTC+2, no daylight saving)
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  });
  const startOfDay = new Date(`${today}T00:00:00+02:00`).toISOString();

  const [ordersResult, products] = await Promise.all([
    createAdminClient()
      .from("orders")
      .select("subtotal_cents")
      .gte("created_at", startOfDay),
    getProducts(),
  ]);

  if (ordersResult.error) {
    console.error("dashboard orders failed:", ordersResult.error.code);
  }

  const orders = ordersResult.data ?? [];
  const salesCents = orders.reduce((sum, o) => sum + (o.subtotal_cents ?? 0), 0);
  const outOfStock = products.filter((p) => !p.inStock);
  const specials = products.filter((p) => p.inStock && p.special);

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card
          label="Orders today"
          value={ordersResult.error ? "-" : String(orders.length)}
        />
        <Card
          label="Sales today"
          value={ordersResult.error ? "-" : formatPrice(salesCents)}
          note="Before delivery fees"
        />
        <Card label="Out of stock" value={String(outOfStock.length)} />
        <Card label="Specials running" value={String(specials.length)} />
      </div>

      <section className="mt-8 rounded-xl border border-gold/40 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-xl text-forest">Out of stock</h2>
          <Link href="/admin/products" className="text-sm text-forest underline">
            Manage drinks
          </Link>
        </div>

        {outOfStock.length === 0 ? (
          <p className="mt-3 text-sm text-bark">Everything is in stock.</p>
        ) : (
          <ul className="mt-3 divide-y divide-gold/20">
            {outOfStock.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 py-2 text-sm">
                <span className="text-ink">{p.name}</span>
                <span className="text-bark">{p.size}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <h1 className="font-serif text-3xl text-forest">Dashboard</h1>
      <p className="mt-1 text-bark">Today at a glance.</p>

      <Suspense fallback={<p className="mt-6 text-bark">Loading...</p>}>
        <Stats />
      </Suspense>
    </>
  );
}