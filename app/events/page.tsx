import { Suspense } from "react";
import EventCard from "@/components/EventCard";
import { getEvents } from "@/lib/data";

async function EventsList() {
  const events = await getEvents();

  if (events.length === 0) {
    return (
      <p className="text-bark">
        No upcoming events right now. Check back soon.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
      {events.map((event) => (
        <EventCard key={event.id} event={event} fluid />
      ))}
    </div>
  );
}

export default function EventsPage() {
  return (
    <section className="bg-cream px-6 py-16">
      <div className="mx-auto max-w-7xl">
        <h1 className="font-serif text-4xl font-extrabold text-forest md:text-5xl">
          Upcoming Events
        </h1>
        <p className="mb-10 mt-2 text-bark">
          Everything happening next, soonest first.
        </p>

        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              <div className="aspect-[3/4] animate-pulse bg-forest/10" />
              <div className="aspect-[3/4] animate-pulse bg-forest/10" />
            </div>
          }
        >
          <EventsList />
        </Suspense>
      </div>
    </section>
  );
}