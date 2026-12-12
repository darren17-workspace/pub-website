import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminDrinkForm from "@/components/AdminDrinkForm";
import { DRINK_ID, toDrinkForm, type ProductRow } from "@/lib/drinks";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

type Params = Promise<{ id: string }>;

async function EditForm({ params }: { params: Params }) {
  await connection();
  if (!(await requireAdmin())) notFound();

  const { id } = await params;
  if (!DRINK_ID.test(id)) notFound();

  const { data } = await createAdminClient()
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const initial = toDrinkForm(data as ProductRow);
  return <AdminDrinkForm key={JSON.stringify(initial)} initial={initial} />;
}

export default function EditDrinkPage({ params }: { params: Params }) {
  return (
    <>
      <Link href="/admin/products" className="text-sm underline">
        Back to drinks
      </Link>
      <h1 className="mt-2 font-serif text-3xl font-bold text-forest">Edit drink</h1>
      <Suspense fallback={<p className="mt-6">Loading...</p>}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}