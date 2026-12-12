import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminDrinkForm from "@/components/AdminDrinkForm";
import { EMPTY_DRINK } from "@/lib/drinks";
import { requireAdmin } from "@/lib/requireAdmin";

async function NewForm() {
  if (!(await requireAdmin())) notFound();
  return <AdminDrinkForm initial={EMPTY_DRINK} />;
}

export default function NewDrinkPage() {
  return (
    <>
      <Link href="/admin/products" className="text-sm underline">
        Back to drinks
      </Link>
      <h1 className="mt-2 font-serif text-3xl font-bold text-forest">New drink</h1>
      <Suspense fallback={<p className="mt-6">Loading...</p>}>
        <NewForm />
      </Suspense>
    </>
  );
}