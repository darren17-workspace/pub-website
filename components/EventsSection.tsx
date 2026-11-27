import Link from "next/link";
import { getEvents } from "@/lib/data";
import EventCard from "./EventCard";

export default async function EventsSection() {
  const events = await getEvents();

  return (
    <section className="relative overflow-hidden bg-cream px-6 py-20">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 select-none font-serif text-[7rem] font-extrabold uppercase leading-none text-forest/5 md:text-[13rem]"
      >
        Events
      </span>

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-extrabold text-forest md:text-5xl">
            Upcoming Events
          </h2>
          <Link
            href="/events"
            className="text-sm font-semibold text-forest transition hover:text-leaf"
          >
            <span className="text-gold">▸</span> view all events
          </Link>
        </div>

        {events.length === 0 ? (
          <p className="text-bark">
            No upcoming events right now. Check back soon.
          </p>
        ) : (
          <div className="flex snap-x gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}