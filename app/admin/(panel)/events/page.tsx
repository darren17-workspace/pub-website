import { notFound } from "next/navigation";
import { Suspense } from "react";
import { clockLabel, dateLabel, feeLabel, saDate, saTime, type EventRow } from "@/lib/events";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

const TABS = [
  { key: "upcoming", label: "Upcoming", empty: "Nothing coming up. Add your next night, or duplicate a past one." },
  { key: "drafts", label: "Drafts", empty: "No drafts." },
  { key: "past", label: "Past", empty: "No past events yet." },
] as const;

type TabKey = (typeof TABS)[number]["key"];
type Search = Promise<{ tab?: string | string[] }>;

export default function AdminEventsPage({ searchParams }: { searchParams: Search }) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest">Events</h1>
          <p className="mt-1">What customers see on your site.</p>
        </div>
        {/* Plain link on purpose: it always opens an empty form */}
        <a href="/admin/events/new" className="rounded-lg border border-gold bg-black px-6 py-3 font-semibold text-gold">
          + Add event
        </a>
      </div>
      <Suspense fallback={<p className="mt-8">Loading events...</p>}>
        <EventList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function EventList({ searchParams }: { searchParams: Search }) {
  // Checked here too: this page reads drafts with the service key
  if (!(await requireAdmin())) notFound();

  const requested = (await searchParams).tab;
  const tab: TabKey = TABS.find((t) => t.key === requested)?.key ?? "upcoming";

  const { data, error } = await createAdminClient()
    .from("events")
    .select("*")
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("admin events load failed:", error.code);
    return <p className="mt-8 text-red-700">Could not load events. Refresh the page.</p>;
  }

  const now = new Date();
  const rows = data as EventRow[];
  const groups: Record<TabKey, EventRow[]> = {
    upcoming: rows.filter((e) => e.status === "published" && new Date(e.ends_at!) > now),
    drafts: rows.filter((e) => e.status === "draft"),
    past: rows.filter((e) => e.status === "published" && new Date(e.ends_at!) <= now).reverse(),
  };

  return (
    <>
      <nav aria-label="Event lists" className="mt-8 flex gap-8 border-b border-gold-soft">
        {TABS.map((t) => (
          <a
            key={t.key}
            href={`/admin/events?tab=${t.key}`}
            aria-current={t.key === tab ? "page" : undefined}
            className={`border-b-[3px] pb-3 ${t.key === tab ? "border-gold font-semibold" : "border-transparent"}`}
          >
            {t.label} ({groups[t.key].length})
          </a>
        ))}
      </nav>

      {groups[tab].length === 0 ? (
        <p className={`mt-6 rounded-2xl border border-gold-soft bg-white p-8 text-center`}>
          {TABS.find((t) => t.key === tab)!.empty}
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {groups[tab].map((event) => (
            <li key={event.id} className="flex flex-wrap items-center gap-5 rounded-2xl border border-gold-soft bg-white p-5 shadow-sm">
              <div className="min-w-0 flex-[1_1_260px]">
                <h2 className="font-serif text-xl font-bold text-forest">{event.title}</h2>
                <p className="mt-1 text-sm font-semibold">
                  {event.starts_at && event.ends_at
                    ? `${dateLabel(saDate(event.starts_at))}, ${clockLabel(saTime(event.starts_at))} to ${clockLabel(saTime(event.ends_at))}`
                    : "No date yet"}
                </p>
                <p className="text-sm">
                  {event.venue || "No venue yet"} · {feeLabel(event.entry_fee_cents)}
                </p>
              </div>
              <a href={`/admin/events/${event.id}`} className="rounded-lg border border-gold bg-black px-5 py-2.5 text-sm font-semibold text-gold">
                Edit
              </a>
              <a href={`/admin/events/new?from=${event.id}`} className="rounded-lg border border-black px-5 py-2.5 text-sm font-semibold">
                Duplicate
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}