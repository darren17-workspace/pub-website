"use server";

import {
  validateAddress,
  validateName,
  validatePhone,
  validateSaId,
} from "@/lib/checkoutValidation";
import { getProducts } from "@/lib/data";
import { getTradingStatus } from "@/lib/hours";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MAX_UNITS = 24;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type PlaceOrderInput = {
  lines: { id: string; qty: number }[];
  name: string;
  phone: string;
  address: string;
  idNumber: string;
  confirmedAdult: boolean;
  idempotencyKey: string;
};

export type PlaceOrderResult =
  | { ok: true; ref: string }
  | { ok: false; error: string };

function fail(error: string): PlaceOrderResult {
  return { ok: false, error };
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

export async function placeOrder(
  input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  // 1. Signed in? The user id comes from the session only.
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return fail("Please sign in again.");

  if (!input || !UUID.test(text(input.idempotencyKey))) {
    return fail("Something went wrong. Refresh the page and try again.");
  }

  // 2. Open?
  if (!getTradingStatus().open) return fail("We are closed right now.");

  // 3. Details
  const name = validateName(text(input.name));
  if (!name.ok) return fail(name.error);
  if (name.value.length > 100) return fail("That name is too long.");

  const phone = validatePhone(text(input.phone));
  if (!phone.ok) return fail(phone.error);

  const address = validateAddress(text(input.address));
  if (!address.ok) return fail(address.error);
  if (address.value.length > 200) return fail("That address is too long.");

  // 4. Age. The ID number is checked here and never saved or logged.
  const id = validateSaId(text(input.idNumber));
  if (!id.ok) return fail(id.error);
  if (input.confirmedAdult !== true) {
    return fail("Confirm that you are 18 or older.");
  }

  // 5. Cart, using the server's own prices and stock
  const lines = input.lines;
  if (!Array.isArray(lines) || lines.length === 0) {
    return fail("Your cart is empty.");
  }
  if (lines.length > MAX_UNITS) {
    return fail(`You can order up to ${MAX_UNITS} items.`);
  }

  const products = new Map((await getProducts()).map((p) => [p.id, p]));
  const seen = new Set<string>();
  const items = [];
  let units = 0;

  for (const line of lines) {
    const product = products.get(text(line?.id));
    if (!product || !product.inStock) {
      return fail("An item in your cart is no longer available.");
    }
    if (!Number.isInteger(line.qty) || line.qty < 1 || seen.has(product.id)) {
      return fail("Check the quantities in your cart.");
    }
    seen.add(product.id);
    units += line.qty;
    items.push({
      product_id: product.id,
      product_name: `${product.name} ${product.size}`.slice(0, 200),
      unit_price_cents: product.price,
      qty: line.qty,
    });
  }

  if (units > MAX_UNITS) {
    return fail(`You can order up to ${MAX_UNITS} items.`);
  }

  // 6. Save the order and its items together
  const { data: ref, error } = await createAdminClient().rpc("place_order", {
    p_user_id: userId,
    p_key: input.idempotencyKey,
    p_name: name.value,
    p_phone: phone.value,
    p_address: address.value,
    p_items: items,
  });

  if (error) {
    if (error.message.includes("TOO_MANY_ORDERS")) {
      return fail("You have reached the order limit. Try again in an hour.");
    }
    console.error("place_order failed:", error.code);
    return fail("We could not place your order. Please try again.");
  }

  return { ok: true, ref: String(ref) };
}

export async function getCheckoutDefaults() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { name: "", phone: "" };

  const { data } = await supabase
    .from("profiles")
    .select("first_name, surname, phone")
    .eq("id", userId)
    .single();

  return {
    name: data ? `${data.first_name} ${data.surname}` : "",
    phone: data?.phone ?? "",
  };
}