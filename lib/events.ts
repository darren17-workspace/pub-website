// Shared event helpers. Safe to use on the server and in the browser.
// All dates and times are shown in South African time.

export type EventRow = {
  id: string;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  venue: string;
  description: string;
  entry_fee_cents: number;
  ticket_url: string;
  image_url: string;
  status: "draft" | "published";
};

export type EventFormValues = {
  id: string;
  title: string;
  date: string;
  start: string;
  end: string;
  venue: string;
  description: string;
  fee: string;
  ticketUrl: string;
  imageUrl: string;
  status: "draft" | "published";
};

export const EMPTY_EVENT: EventFormValues = {
  id: "",
  title: "",
  date: "",
  start: "",
  end: "",
  venue: "",
  description: "",
  fee: "0",
  ticketUrl: "",
  imageUrl: "",
  status: "draft",
};

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// "2026-11-30"
export function saDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  });
}

// "14:00"
export function saTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Johannesburg",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

// "14:00" -> "2PM"
export function clockLabel(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  const minutes = minute ? `:${String(minute).padStart(2, "0")}` : "";
  return `${hour % 12 || 12}${minutes}${hour < 12 ? "AM" : "PM"}`;
}

// "2026-11-30" -> "30 November 2026"
export function dateLabel(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function feeLabel(cents: number): string {
  if (cents === 0) return "Free";
  return `R${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

export function toFormValues(row: EventRow): EventFormValues {
  return {
    id: row.id,
    title: row.title,
    date: row.starts_at ? saDate(row.starts_at) : "",
    start: row.starts_at ? saTime(row.starts_at) : "",
    end: row.ends_at ? saTime(row.ends_at) : "",
    venue: row.venue,
    description: row.description,
    fee: String(row.entry_fee_cents / 100),
    ticketUrl: row.ticket_url,
    imageUrl: row.image_url,
    status: row.status,
  };
}