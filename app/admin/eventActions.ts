"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { UUID } from "@/lib/events";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

export type EventState = { message: string };

const BUCKET = "event-posters";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

// "150" or "149.50" -> cents
function feeToCents(input: string): number | null {
  if (input === "") return 0;
  const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(input);
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents <= 10_000_000 ? cents : null;
}

function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function isTime(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

function posterPath(url: string): string | null {
  return url.split(`/object/public/${BUCKET}/`)[1] ?? null;
}

export async function saveEvent(
  _prev: EventState,
  formData: FormData
): Promise<EventState> {
  if (!(await requireAdmin())) return { message: "Not allowed." };

  const id = text(formData, "id");
  if (id && !UUID.test(id)) return { message: "Bad event." };

  const publish = text(formData, "intent") === "publish";

  const title = text(formData, "title");
  if (!title || title.length > 100) {
    return { message: "Give the event a name (100 characters or fewer)." };
  }

  const venue = text(formData, "venue");
  if (venue.length > 150) return { message: "Venue must be 150 characters or fewer." };

  const description = text(formData, "description").replace(/\r\n/g, "\n");
  if (description.length > 1000) {
    return { message: "Description must be 1000 characters or fewer." };
  }

  const fee = feeToCents(text(formData, "fee"));
  if (fee === null) return { message: "Entry fee must be a rand amount, e.g. 150." };

  let ticketUrl = text(formData, "ticket_url");
  if (ticketUrl) {
    try {
      const parsed = new URL(ticketUrl);
      if (parsed.protocol !== "https:" || ticketUrl.length > 300) throw new Error();
      ticketUrl = parsed.href;
    } catch {
      return { message: "Ticket link must be a full address starting with https://" };
    }
  }

  const date = text(formData, "date");
  const start = text(formData, "start");
  const end = text(formData, "end");
  let startsAt: string | null = null;
  let endsAt: string | null = null;

  if (date) {
    if (!isRealDate(date) || !isTime(start) || !isTime(end)) {
      return { message: "Fill in the date, start time and end time." };
    }
    // South Africa is always UTC+2
    const from = new Date(`${date}T${start}:00+02:00`);
    const to = new Date(`${date}T${end}:00+02:00`);
    // An end time at or before the start means it ends the next day
    if (to <= from) to.setUTCDate(to.getUTCDate() + 1);
    startsAt = from.toISOString();
    endsAt = to.toISOString();
  }

  const file = formData.get("image");
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile) {
    if (!EXTENSIONS[file.type]) return { message: "Poster must be JPG, PNG or WebP." };
    if (file.size > MAX_IMAGE_BYTES) return { message: "Poster must be 2 MB or smaller." };
  }

  const admin = createAdminClient();

  let oldImage = "";
  if (id) {
    const { data, error } = await admin
      .from("events")
      .select("image_url")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return { message: "That event no longer exists." };
    oldImage = data.image_url;
  }

  if (publish) {
    if (!endsAt) return { message: "Pick a date and times before publishing." };
    if (new Date(endsAt) <= new Date()) return { message: "That date has already passed." };
    if (!venue) return { message: "Add the venue before publishing." };
    if (!hasFile && !oldImage) return { message: "Add a poster before publishing." };
  }

  let imageUrl = oldImage;
  let uploaded: string | null = null;

  if (hasFile) {
    const path = `${crypto.randomUUID()}.${EXTENSIONS[file.type]}`;
    const { error } = await admin.storage
      .from(BUCKET)
      .upload(path, await file.arrayBuffer(), { contentType: file.type });
    if (error) {
      console.error("poster upload failed:", error.message);
      return { message: "Poster upload failed." };
    }
    uploaded = path;
    imageUrl = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  const row = {
    title,
    starts_at: startsAt,
    ends_at: endsAt,
    venue,
    description,
    entry_fee_cents: fee,
    ticket_url: ticketUrl,
    image_url: imageUrl,
    status: publish ? "published" : "draft",
  };

  const result = id
    ? await admin.from("events").update(row).eq("id", id).select("id").single()
    : await admin.from("events").insert(row).select("id").single();

  if (result.error) {
    console.error("event save failed:", result.error.code);
    if (uploaded) await admin.storage.from(BUCKET).remove([uploaded]);
    return { message: "Could not save. Please try again." };
  }

  // Tidy up the replaced poster
  const stale = uploaded ? posterPath(oldImage) : null;
  if (stale) await admin.storage.from(BUCKET).remove([stale]);

  revalidatePath("/admin/events");
  redirect(
    publish
      ? `/admin/events/published?id=${result.data.id}`
      : "/admin/events?tab=drafts"
  );
}

export async function deleteEvent(id: string): Promise<EventState> {
  if (!(await requireAdmin())) return { message: "Not allowed." };
  if (!UUID.test(id)) return { message: "Bad event." };

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("events")
    .delete()
    .eq("id", id)
    .select("image_url")
    .maybeSingle();

  if (error) {
    console.error("event delete failed:", error.code);
    return { message: "Could not delete. Please try again." };
  }

  const path = data ? posterPath(data.image_url) : null;
  if (path) await admin.storage.from(BUCKET).remove([path]);

  revalidatePath("/admin/events");
  redirect("/admin/events");
}