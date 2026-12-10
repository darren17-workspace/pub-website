"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

export type SaveState = { ok: boolean; message: string };

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// "269.99" -> 26999. Done with text, not decimals, so there are no rounding errors.
function randsToCents(input: string): number | null {
  const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0") || 0);
  return cents >= 100 && cents <= 10_000_000 ? cents : null;
}

export async function saveProduct(
  _prev: SaveState,
  formData: FormData
): Promise<SaveState> {
  if (!(await requireAdmin())) return { ok: false, message: "Not allowed." };

  const id = String(formData.get("id") ?? "");
  if (!/^[a-z0-9-]{1,100}$/.test(id)) return { ok: false, message: "Bad product." };

  const price = randsToCents(String(formData.get("price") ?? ""));
  if (price === null) {
    return { ok: false, message: "Price must be between R1.00 and R100000, e.g. 269.99." };
  }

  const special = String(formData.get("special") ?? "").trim();
  if (special.length > 50) {
    return { ok: false, message: "Special text must be 50 characters or fewer." };
  }

  const update: Record<string, unknown> = {
    price_cents: price,
    special: special || null,
    in_stock: formData.get("in_stock") === "on",
  };

  const admin = createAdminClient();

  // Optional picture
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const ext = EXTENSIONS[file.type];
    if (!ext) return { ok: false, message: "Picture must be JPG, PNG or WebP." };
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, message: "Picture must be 2 MB or smaller." };
    }

    // New file name each time, so browsers never show an old cached picture
    const path = `${id}-${Date.now()}.${ext}`;
    const { error: uploadError } = await admin.storage
      .from("product-images")
      .upload(path, await file.arrayBuffer(), { contentType: file.type });

    if (uploadError) {
      console.error("image upload failed:", uploadError.message);
      return { ok: false, message: "Picture upload failed." };
    }
    update.image_url = admin.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }

  const { error } = await admin.from("products").update(update).eq("id", id);
  if (error) {
    console.error("product update failed:", error.code);
    return { ok: false, message: "Could not save. Please try again." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Saved." };
}