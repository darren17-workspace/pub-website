import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getEventById } from "@/lib/data";

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-ZA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function EventDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) notFound();

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="relative aspect-[3/4] w-full max-w-md overflow-hidden bg-forest/10 shadow-lg">
        <Image
          src={event.image}
          alt={`Poster for ${event.title}`}
          fill
          priority
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover"
        />
      </div>

      <div>
        <h1 className="font-serif text-3xl font-extrabold text-forest md:text-5xl">
          {event.title}
        </h1>

        <dl className="mt-6 space-y-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-widest text-bark">
              Date
            </dt>
            <dd className="text-lg font-semibold text-forest">
              {formatDate(event.date)}
            </dd>
          </div>

          {event.time && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-widest text-bark">
                Time
              </dt>
              <dd className="text-lg font-semibold text-forest">
                {event.time}
              </dd>
            </div>
          )}

          {event.location && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-widest text-bark">
                Where
              </dt>
              <dd className="text-lg font-semibold text-forest">
                {event.location}
              </dd>
            </div>
          )}

          {event.entryFee !== undefined && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-widest text-bark">
                Entry
              </dt>
              <dd className="text-lg font-semibold text-forest">
                {event.entryFee}
              </dd>
            </div>
          )}
        </dl>

        <p className="mt-6 max-w-lg whitespace-pre-line text-bark">{event.description}</p>

        {event.ended ? (
          <p className="mt-6 font-semibold text-bark">This event has ended.</p>
        ) : (
          event.ticketUrl && (
            <a
              href={event.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-lg border border-gold bg-black px-8 py-3 font-semibold text-gold"
            >
              Get tickets
            </a>
          )
        )}
      </div>
    </div>
  );
}

export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <section className="bg-cream px-6 py-16">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/events"
          className="mb-8 inline-block text-sm font-semibold text-forest hover:text-leaf"
        >
          <span className="text-gold">◂</span> All events
        </Link>

        <Suspense
          fallback={<div className="aspect-[3/4] w-full max-w-md animate-pulse bg-forest/10" />}
        >
          <EventDetails params={params} />
        </Suspense>
      </div>
    </section>
  );
}