import { connection } from "next/server";
import { PubEvent } from "./types";

// Today's date as YYYY-MM-DD in South African time
function today(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  });
}

// All events that have not passed yet, soonest first
export async function getEvents(): Promise<PubEvent[]> {
  // Tells Next.js this must run at request time, because "today" changes
  await connection();

  const currentDay = today();

  return sampleEvents
    .filter((event) => event.date >= currentDay)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getEventById(id: string): Promise<PubEvent | undefined> {
  return sampleEvents.find((event) => event.id === id);
}

export const sampleEvents: PubEvent[] = [
  {
    id: "mzansi-lifestyle",
    title: "Mzansi Lifestyle (3rd Annual Event)",
    date: "2026-12-05",
    time: "2PM to 2AM",
    location: "Palm Ridge Ext 10, Open Space",
    description:
      "Pastel colours theme. Tickets sold at the venue and Computicket.",
    image: "/events/mzansi-lifestyle.jpg",
    entryFee: "150",
  },
];
