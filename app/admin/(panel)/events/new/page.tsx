import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminEventForm from "@/components/AdminEventForm";
import { EMPTY_EVENT, toFormValues, UUID, type EventRow } from "@/lib/events";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

type Search = Promise<{ from?: string | string[] }>;

export default function NewEventPage({ searchParams }: { searchParams: Search }) {
  return (
    <>
      <Link href="/admin/events" className="text-sm underline">
        Back to events
      </Link>
      <h1 className="mt-2 font-serif text-3xl font-bold text-forest">New event</h1>
      <Suspense fallback={<p className="mt-6">Loading...</p>}>
        <NewForm searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewForm({ searchParams }: { searchParams: Search }) {
  if (!(await requireAdmin())) notFound();

  const from = (await searchParams).from;
  let initial = EMPTY_EVENT;

  // Duplicate: copy the details, but not the date or the poster
  if (typeof from === "string" && UUID.test(from)) {
    const { data } = await createAdminClient()
      .from("events")
      .select("*")
      .eq("id", from)
      .maybeSingle();
    if (data) {
      initial = {
        ...toFormValues(data as EventRow),
        id: "",
        date: "",
        imageUrl: "",
        status: "draft",
      };
    }
  }

  return <AdminEventForm key={String(from ?? "new")} initial={initial} />;
}