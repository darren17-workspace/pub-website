"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { categories } from "@/lib/categories";
import {
  DRINK_ID,
  MAX_ML,
  MAX_PACK,
  sizeLabel,
  slugify,
  toCents,
  wholeNumber,
} from "@/lib/drinks";
import { latestDate, todaySa } from "@/lib/events";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

export type DrinkState = { message: string };

const BUCKET = "product-images";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function picturePath(url: string): string | null {
  return url.split(`/object/public/${BUCKET}/`)[1] ?? null;
}

function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export async function saveDrink(
  _prev: DrinkState,
  formData: FormData
): Promise<DrinkState> {
  if (!(await requireAdmin())) return { message: "Not allowed." };

  const id = text(formData, "id");
  if (id && !DRINK_ID.test(id)) return { message: "Bad product." };

  const name = text(formData, "name");
  if (name.length < 2 || name.length > 100) {
    return { message: "The name must be 2 to 100 characters." };
  }

  const brand = slugify(text(formData, "brand"));
  if (!brand) return { message: "Add the brand." };

  const category = text(formData, "category");
  if (!categories.some((c) => c.slug === category)) {
    return { message: "Pick a category." };
  }

  const pack = wholeNumber(text(formData, "pack"), MAX_PACK);
  if (pack === null) return { message: `The count must be 1 to ${MAX_PACK}.` };

  const ml = wholeNumber(text(formData, "ml"), MAX_ML);
  if (ml === null) return { message: `The ml must be 1 to ${MAX_ML}.` };

  const price = toCents(text(formData, "price"));
  if (price === null || price < 100 || price > 10_000_000) {
    return { message: "Price must be between R1 and R100000, e.g. 14 or 14.99." };
  }

  const discountText = text(formData, "discount");
  let discount: number | null = null;
  let ends: string | null = null;

  if (discountText) {
    const value = toCents(discountText);
    if (value === null) return { message: "Discount must be an amount, e.g. 20 or 4.50." };
    if (value >= price) return { message: "The discount must be less than the price." };
    if (value > 0) {
      discount = value;
      ends = text(formData, "ends");
      if (!isRealDate(ends)) return { message: "Pick the date the discount ends." };
      if (ends < todaySa()) return { message: "That end date has passed." };
      if (ends > latestDate()) return { message: "Pick an end date within 2 years." };
    }
  }

  const file = formData.get("image");
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile) {
    if (!EXTENSIONS[file.type]) return { message: "Picture must be JPG, PNG or WebP." };
    if (file.size > MAX_IMAGE_BYTES) return { message: "Picture must be 2 MB or smaller." };
  }

  const admin = createAdminClient();

  let oldImage = "";
  if (id) {
    const { data, error } = await admin
      .from("products")
      .select("image_url")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return { message: "That drink no longer exists." };
    oldImage = data.image_url;
  }

  const size = sizeLabel(pack, ml);
  const row: Record<string, unknown> = {
    name,
    brand,
    category,
    size,
    pack_count: pack,
    volume_ml: ml,
    price_cents: price,
    discount_cents: discount,
    discount_ends: ends,
    special: null,
    in_stock: formData.get("in_stock") === "on",
  };

  let newId = id || slugify(`${name} ${size}`);
  if (!newId) return { message: "Use letters or numbers in the name." };

  let uploaded: string | null = null;
  if (hasFile) {
    const path = `${newId}-${crypto.randomUUID()}.${EXTENSIONS[file.type]}`;
    const { error } = await admin.storage
      .from(BUCKET)
      .upload(path, await file.arrayBuffer(), { contentType: file.type });
    if (error) {
      console.error("image upload failed:", error.message);
      return { message: "Picture upload failed." };
    }
    uploaded = path;
    row.image_url = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  let result = id
    ? await admin.from("products").update(row).eq("id", id)
    : await admin.from("products").insert({ ...row, id: newId });

  // Another drink already has this web address: add a few random characters
  if (!id && result.error?.code === "23505") {
    newId = `${newId}-${crypto.randomUUID().slice(0, 4)}`;
    result = await admin.from("products").insert({ ...row, id: newId });
  }

  if (result.error) {
    console.error("product save failed:", result.error.code);
    if (uploaded) await admin.storage.from(BUCKET).remove([uploaded]);
    return { message: "Could not save. Please try again." };
  }

  const stale = uploaded ? picturePath(oldImage) : null;
  if (stale) await admin.storage.from(BUCKET).remove([stale]);

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function setStock(id: string, inStock: boolean): Promise<DrinkState> {
  if (!(await requireAdmin())) return { message: "Not allowed." };
  if (!DRINK_ID.test(id) || typeof inStock !== "boolean") {
    return { message: "Bad product." };
  }

  const { error } = await createAdminClient()
    .from("products")
    .update({ in_stock: inStock })
    .eq("id", id);

  if (error) {
    console.error("stock update failed:", error.code);
    return { message: "Could not change the stock. Please try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  return { message: "" };
}