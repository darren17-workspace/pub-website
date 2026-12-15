"use server";

import { isValidBarcode } from "@/lib/barcode";
import { MAX_ML, MAX_PACK } from "@/lib/drinks";
import { requireAdmin } from "@/lib/requireAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

export type BarcodeResult =
  | { ok: true; name: string; category: string; pack: string; ml: string; image: string }
  | { ok: false; message: string };

const CATEGORY_WORDS: [string, string[]][] = [
  ["whisky", ["whisky", "whiskies", "whiskey", "whiskeys"]],
  ["vodka", ["vodka", "vodkas"]],
  ["brandy", ["brandy", "brandies", "cognac", "cognacs"]],
  ["gin", ["gin", "gins"]],
  ["cider", ["cider", "ciders"]],
  ["beer", ["beer", "beers", "lagers"]],
  ["wine", ["wine", "wines"]],
];

function fail(message: string): BarcodeResult {
  return { ok: false, message };
}

// "6 x 330 ml", "75cl" or "1 L" -> pack and millilitres
function size(quantity: string) {
  const match = /(?:(\d{1,3})\s*[x×]\s*)?(\d+(?:[.,]\d+)?)\s*(ml|cl|l)\b/i.exec(quantity);
  if (!match) return { pack: "", ml: "" };
  const unit = match[3].toLowerCase();
  const ml = Math.round(
    Number(match[2].replace(",", ".")) * (unit === "l" ? 1000 : unit === "cl" ? 10 : 1)
  );
  const pack = Number(match[1] ?? 1);
  return {
    pack: pack >= 1 && pack <= MAX_PACK ? String(pack) : "",
    ml: ml >= 1 && ml <= MAX_ML ? String(ml) : "",
  };
}

export async function lookupBarcode(code: string, currentId: string): Promise<BarcodeResult> {
  if (!(await requireAdmin())) return fail("Not allowed.");
  if (typeof code !== "string" || !isValidBarcode(code)) {
    return fail("That barcode number is not valid. Check the digits.");
  }

  // Our own drinks come first
  const { data: saved } = await createAdminClient()
    .from("products")
    .select("id, name")
    .eq("barcode", code)
    .maybeSingle();
  if (saved && saved.id !== currentId) {
    return fail(`Already saved as "${saved.name}". Edit it from your drinks list.`);
  }

  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,quantity,categories_tags,image_front_url`,
      {
        headers: { "User-Agent": "KwaBoboPub/1.0" },
        signal: AbortSignal.timeout(10_000),
        cache: "no-store",
      }
    );
    if (response.status === 429) return fail("Too many lookups. Wait a minute and try again.");

    const data = response.ok ? await response.json() : null;
    if (data?.status !== 1) return fail("Not found online. Type the details in once.");

    const product = data.product ?? {};
    const words = (product.categories_tags ?? []).join(" ").split(/[^a-z]+/);
    const category =
      CATEGORY_WORDS.find(([, list]) => list.some((w) => words.includes(w)))?.[0] ?? "";

    return {
      ok: true,
      name: String(product.product_name ?? "").replace(/\s+/g, " ").trim().slice(0, 100),
      category,
      ...size(String(product.quantity ?? "")),
      image: String(product.image_front_url ?? ""),
    };
  } catch {
    return fail("Could not reach the barcode database. Type the details in.");
  }
}