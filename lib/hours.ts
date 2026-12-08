// lib/hours.ts

const TIME_ZONE = "Africa/Johannesburg";

// Minutes after midnight. A close time above 1440 means "after midnight
// the next day", e.g. 26 * 60 = 02:00.
type Slot = { open: number; close: number };

// Index 0 = Sunday ... 6 = Saturday.
// Keep these in sync with the hours shown in lib/site.ts.
const SCHEDULE: Slot[] = [
  { open: 9 * 60, close: 24 * 60 }, // Sunday    09:00 to 00:00
  { open: 10 * 60, close: 22 * 60 }, // Monday    10:00 to 22:00
  { open: 10 * 60, close: 22 * 60 }, // Tuesday   10:00 to 22:00
  { open: 10 * 60, close: 22 * 60 }, // Wednesday 10:00 to 22:00
  { open: 10 * 60, close: 22 * 60 }, // Thursday  10:00 to 22:00
  { open: 10 * 60, close: 26 * 60 }, // Friday    10:00 to 02:00
  { open: 10 * 60, close: 26 * 60 }, // Saturday  10:00 to 02:00
];

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export type TradingStatus =
  | { open: true }
  | { open: false; nextOpen: string };

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Day of week (0-6) and minutes since midnight, in South African time
function saNow(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: DAY_NAMES.indexOf(get("weekday")),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function getTradingStatus(now: Date = new Date()): TradingStatus {
  const { day, minutes } = saNow(now);
  const today = SCHEDULE[day];
  const yesterday = SCHEDULE[(day + 6) % 7];

  // Still inside today's opening window
  if (minutes >= today.open && minutes < Math.min(today.close, 24 * 60)) {
    return { open: true };
  }

  // Early hours of today that belong to yesterday's late opening
  if (yesterday.close > 24 * 60 && minutes < yesterday.close - 24 * 60) {
    return { open: true };
  }

  // Closed: find the next opening time
  if (minutes < today.open) {
    return { open: false, nextOpen: `today at ${formatTime(today.open)}` };
  }
  const tomorrow = (day + 1) % 7;
  return {
    open: false,
    nextOpen: `tomorrow (${DAY_NAMES[tomorrow]}) at ${formatTime(SCHEDULE[tomorrow].open)}`,
  };
}