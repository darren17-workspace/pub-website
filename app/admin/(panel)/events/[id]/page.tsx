import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminEventForm from "@/components/AdminEventForm";
import { toFormValues, UUID, type EventRow } from "@/lib/events";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

type Params = Promise<{ id: string }>;

export default function EditEventPage({ params }: { params: Params }) {
  return (
    <>
      <Link href="/admin/events" className="text-sm underline">
        Back to events
      </Link>
      <h1 className="mt-2 font-serif text-3xl font-bold text-forest">Edit event</h1>
      <Suspense fallback={<p className="mt-6">Loading...</p>}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}

async function EditForm({ params }: { params: Params }) {
  if (!(await requireAdmin())) notFound();

  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { data } = await createAdminClient()
    .from("events")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const initial = toFormValues(data as EventRow);
  return <AdminEventForm key={JSON.stringify(initial)} initial={initial} />;
}