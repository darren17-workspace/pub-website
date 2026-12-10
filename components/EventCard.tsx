import Image from "next/image";
import Link from "next/link";
import { PubEvent } from "@/lib/types";

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export default function EventCard({ event,
  fluid = false, }: { event: PubEvent; fluid?: boolean;}) {
  // "2026-12-05" -> day "05", month "Dec"
  const [, month, day] = event.date.split("-");
  const monthLabel = months[Number(month) - 1];

  return (
    <Link
      href={`/events/${event.id}`}
      className={`group block ${fluid ? "" : "w-64 shrink-0 snap-start md:w-auto"}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-forest/10 shadow-md">
        <Image
          src={event.image}
          alt={`Poster for ${event.title}`}
          fill
          sizes="(min-width: 768px) 25vw, 256px"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute right-3 top-0 bg-gold px-3 pb-2 pt-2 text-center leading-none text-forest shadow">
          <span className="block text-2xl font-extrabold">{day}</span>
          <span className="block text-xs font-semibold uppercase">
            {monthLabel}
          </span>
        </div>
      </div>

      <h3 className="mt-3 font-semibold text-forest group-hover:text-leaf">
        {event.title}
      </h3>
      {event.entryFee !== undefined && (
        <p className="text-sm text-bark">
          {event.entryFee === "Free" ? "Free entry" : `Entry ${event.entryFee}`}
        </p>
      )}
    </Link>
  );
}