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

// ---------- Date and time rules (used by the form AND the server) ----------

export const MAX_HOURS = 18; // longest an event can run
export const MAX_YEARS_AHEAD = 2; // catches typos such as 2062

export type Schedule = { date: string; start: string; end: string };

type ScheduleResult =
  | { error: string }
  | { error: null; startsAt: string | null; endsAt: string | null };

function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function isTime(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function todaySa(now: Date = new Date()): string {
  return saDate(now.toISOString());
}

export function latestDate(now: Date = new Date()): string {
  const today = todaySa(now);
  const year = Number(today.slice(0, 4)) + MAX_YEARS_AHEAD;
  const rest = today.slice(4) === "-02-29" ? "-02-28" : today.slice(4);
  return `${year}${rest}`;
}

// "original" is what is already saved. An unchanged date is treated differently,
// so you can still fix a typo while an event is running.
export function checkSchedule(
  value: Schedule,
  original: Schedule,
  publish: boolean,
  now: Date = new Date()
): ScheduleResult {
  const { date, start, end } = value;

  // A new event copied from another has times but no date yet
  if (!date) {
    if (publish) return { error: "Pick a date before publishing." };
    if (start || end) return { error: "Pick a date, or clear the start and end times." };
    return { error: null, startsAt: null, endsAt: null };
  }

  if (!isRealDate(date)) return { error: "That is not a real date." };
  if (!isTime(start) || !isTime(end)) return { error: "Fill in the start and end times." };
  if (start === end) return { error: "Start and end time cannot be the same." };

  // South Africa is always UTC+2
  const from = new Date(`${date}T${start}:00+02:00`);
  const to = new Date(`${date}T${end}:00+02:00`);
  // An end time before the start means it ends the next day
  if (to < from) to.setUTCDate(to.getUTCDate() + 1);

  if (to.getTime() - from.getTime() > MAX_HOURS * 3_600_000) {
    return { error: `An event can run for ${MAX_HOURS} hours at most. Check the times.` };
  }

  const changed =
    date !== original.date || start !== original.start || end !== original.end;

  if (changed) {
    if (date < todaySa(now)) return { error: "That date is in the past." };
    if (from <= now) return { error: "That start time has already passed." };
    if (date > latestDate(now)) {
      return { error: `Pick a date within the next ${MAX_YEARS_AHEAD} years.` };
    }
  }

  if (publish && to <= now) {
    return { error: "This event is over. Use Duplicate to run it again." };
  }

  return { error: null, startsAt: from.toISOString(), endsAt: to.toISOString() };
}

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