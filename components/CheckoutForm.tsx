"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getCheckoutDefaults,
  placeOrder,
  type PriceChange,
} from "@/app/checkout/actions";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { formatPhoneInput } from "@/lib/phone";
import type { Product } from "@/lib/types";
import {
  validateName,
  validatePhone,
  validateAddress,
  validateSaId,
} from "@/lib/checkoutValidation";
import { getTradingStatus, type TradingStatus } from "@/lib/hours";

const noopSubscribe = () => () => {};
const MAX_UNITS = 24; // must match actions.ts and the database

// A price the server told us is newer than the page's product list
type Fresh = { price: number; wasPrice?: number; special?: string };

type Fields = {
  name: string;
  phone: string;
  address: string;
  idNumber: string;
  confirm: boolean;
};
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;

const ORDER: Key[] = ["name", "phone", "address", "idNumber", "confirm"];

function check(f: Fields): Errors {
  const errors: Errors = {};
  const name = validateName(f.name);
  const phone = validatePhone(f.phone);
  const address = validateAddress(f.address);
  const id = validateSaId(f.idNumber);
  if (!name.ok) errors.name = name.error;
  if (!phone.ok) errors.phone = phone.error;
  if (!address.ok) errors.address = address.error;
  if (!id.ok) errors.idNumber = id.error;
  if (!f.confirm) errors.confirm = "Please confirm before continuing.";
  return errors;
}

function Field({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  multiline = false,
  type,
  inputMode,
  autoComplete,
  maxLength,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  hint?: string;
  multiline?: boolean;
  type?: string;
  inputMode?: "text" | "tel" | "numeric";
  autoComplete?: string;
  maxLength?: number;
  placeholder?: string;
}) {
  const describedBy =
    [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
      .filter(Boolean)
      .join(" ") || undefined;

  const className = `mt-1 w-full rounded-lg border bg-white px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-forest ${
    error ? "border-red-700" : "border-forest/40"
  }`;

  const common = {
    id,
    value,
    onBlur,
    inputMode,
    autoComplete,
    maxLength,
    placeholder,
    className,
    "aria-invalid": !!error,
    "aria-describedby": describedBy,
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-bark">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea
          {...common}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          {...common}
          type={type ?? "text"}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutForm({ products }: { products: Product[] }) {
  const { lines, clear } = useCart();

  // Same trick as the cart page: wait for the browser before reading the cart
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const [values, setValues] = useState<Fields>({
    name: "",
    phone: "",
    address: "",
    idNumber: "",
    confirm: false,
  });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [status, setStatus] = useState<TradingStatus>(() => getTradingStatus());
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [placed, setPlaced] = useState<{ ref: string; totalCents: number } | null>(null);
  // Prices the server says are newer than this page's list, and what changed
  const [fresh, setFresh] = useState<Record<string, Fresh>>({});
  const [priceChanges, setPriceChanges] = useState<PriceChange[]>([]);
  const noticeRef = useRef<HTMLDivElement>(null);
  // One key per order, so a repeated submit can't create a second order
  const orderKey = useRef({ signature: "", key: "" });

  // Re-check every 30 seconds so the page notices opening and closing time
  useEffect(() => {
    const timer = setInterval(() => setStatus(getTradingStatus()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Fill in name and phone, without overwriting anything already typed
  useEffect(() => {
    getCheckoutDefaults()
      .then((d) =>
        setValues((v) => ({
          ...v,
          name: v.name || d.name,
          phone: v.phone || formatPhoneInput(d.phone),
        }))
      )
      .catch(() => {});
  }, []);

  // When prices change, bring the notice into view (it sits above the button)
  useEffect(() => {
    if (priceChanges.length > 0) {
      noticeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [priceChanges]);

  const byId = useMemo(
    () =>
      new Map<string, Product>(
        products.map((product) => {
          const f = fresh[product.id];
          return [
            product.id,
            f
              ? { ...product, price: f.price, wasPrice: f.wasPrice, special: f.special }
              : product,
          ] as [string, Product];
        })
      ),
    [products, fresh]
  );

  const rows = useMemo(
    () =>
      lines.map((line) => {
        const product = byId.get(line.id);
        const orderable =
          !!product &&
          product.inStock &&
          Number.isFinite(product.price) &&
          product.price >= 0;
        return { line, product, orderable };
      }),
    [lines, byId]
  );

  let totalCents = 0;
  let units = 0;
  for (const row of rows) {
    units += row.line.qty;
    if (row.orderable && row.product) {
      totalCents += row.product.price * row.line.qty;
    }
  }
  const hasProblem = rows.some((row) => !row.orderable);
  const tooMany = units > MAX_UNITS;

  const errors = useMemo(() => check(values), [values]);
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  function update<K extends Key>(key: K, value: Fields[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setServerError("");
  }
  function touch(key: Key) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setTouched({ name: true, phone: true, address: true, idNumber: true, confirm: true });
    setServerError("");

    // Re-check the time at the moment of submit, in case the pub closed
    // while the person was filling in the form
    const now = getTradingStatus();
    setStatus(now);
    if (!now.open || tooMany) return;

    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`checkout-${firstBad}`)?.focus();
      return;
    }

    const signature = JSON.stringify([lines, values.name, values.phone, values.address]);
    if (orderKey.current.signature !== signature) {
      orderKey.current = { signature, key: crypto.randomUUID() };
    }

    setSubmitting(true);
    setPriceChanges([]);
    try {
      const result = await placeOrder({
        // expectedCents is the price on screen right now, so the server can
        // tell if it moved (for example, a discount ended) before saving
        lines: lines.map(({ id, qty }) => ({
          id,
          qty,
          expectedCents: byId.get(id)?.price ?? -1,
        })),
        name: values.name,
        phone: values.phone,
        address: values.address,
        idNumber: values.idNumber,
        confirmedAdult: values.confirm,
        idempotencyKey: orderKey.current.key,
      });

      if (result.ok) {
        setPlaced({ ref: result.ref, totalCents: result.totalCents });
        clear();
      } else if (result.priceChanges && result.priceChanges.length > 0) {
        const changes = result.priceChanges;
        // Show the new prices; nothing was saved, so the customer confirms again
        setFresh((prev) => {
          const next = { ...prev };
          for (const c of changes) {
            next[c.id] = {
              price: c.toCents,
              wasPrice: c.wasCents ?? undefined,
              special: c.special ?? undefined,
            };
          }
          return next;
        });
        setPriceChanges(changes);
      } else {
        setServerError(result.error);
      }
    } catch {
      setServerError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) {
    return <p className="mt-8 text-bark">Loading your checkout...</p>;
  }

  // Must come before the empty-cart check, because the cart is now empty
  if (placed) {
    return (
      <div role="status" className="mt-8 rounded-xl border border-gold/40 bg-cream p-8 text-center">
        <p className="font-serif text-2xl text-forest">Order received</p>
        <p className="mt-2 text-ink">
          Your order number is <strong>{placed.ref}</strong>.
        </p>
        <p className="mt-2 text-ink">
          Items total: <strong>{formatPrice(placed.totalCents)}</strong>{" "}
          <span className="text-bark">(delivery not included)</span>
        </p>
        <p className="mt-2 text-bark">Nothing has been charged.</p>
        <Link href="/drinks" className="mt-6 inline-block text-forest underline">
          Back to drinks
        </Link>
      </div>
    );
  }

  if (rows.length === 0 || hasProblem) {
    return (
      <div className="mt-8 rounded-xl border border-gold/40 bg-cream p-8 text-center">
        <p className="font-serif text-2xl text-forest">
          {rows.length === 0 ? "Your cart is empty" : "Check your cart first"}
        </p>
        <p className="mt-2 text-bark">
          {rows.length === 0
            ? "Add some drinks before checking out."
            : "Some items can't be ordered right now. Remove them to continue."}
        </p>
        <Link href="/cart" className="mt-6 inline-block text-forest underline">
          Back to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem] md:items-start">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-xl border border-gold/40 bg-cream p-5"
      >
        {!status.open && (
          <p
            role="status"
            className="rounded-lg border border-gold bg-white p-3 text-sm font-semibold text-ink"
          >
            We are closed right now. Orders open again {status.nextOpen}.
          </p>
        )}

        <Field
          id="checkout-name"
          label="Full name"
          hint="Must match the name on your ID."
          value={values.name}
          onChange={(v) => update("name", v)}
          onBlur={() => touch("name")}
          error={shown("name")}
          autoComplete="name"
          maxLength={100}
        />
        <Field
          id="checkout-phone"
          label="Cellphone number"
          hint="The driver will call this number."
          value={values.phone}
          onChange={(v) => update("phone", formatPhoneInput(v))}
          onBlur={() => touch("phone")}
          error={shown("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="071 234 5678"
          maxLength={20}
        />
        <Field
          id="checkout-address"
          label="Delivery address"
          hint="Stand or house number, street, area and extension."
          value={values.address}
          onChange={(v) => update("address", v)}
          onBlur={() => touch("address")}
          error={shown("address")}
          multiline
          autoComplete="street-address"
          maxLength={200}
        />
        <Field
          id="checkout-idNumber"
          label="SA ID number"
          hint="Used only to check that you are 18 or older."
          value={values.idNumber}
          onChange={(v) => update("idNumber", v.replace(/\D/g, "").slice(0, 13))}
          onBlur={() => touch("idNumber")}
          error={shown("idNumber")}
          inputMode="numeric"
          autoComplete="off"
          maxLength={13}
        />

        <div>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              id="checkout-confirm"
              type="checkbox"
              checked={values.confirm}
              onChange={(e) => update("confirm", e.target.checked)}
              onBlur={() => touch("confirm")}
              aria-invalid={!!shown("confirm")}
              aria-describedby={shown("confirm") ? "checkout-confirm-error" : undefined}
              className="mt-1 h-4 w-4 accent-forest"
            />
            <span>
              I confirm I am 18 or older and I will show my ID to the driver on
              delivery.
            </span>
          </label>
          {shown("confirm") && (
            <p
              id="checkout-confirm-error"
              role="alert"
              className="mt-1 text-sm text-red-700"
            >
              {shown("confirm")}
            </p>
          )}
        </div>

        {priceChanges.length > 0 && (
          <div
            ref={noticeRef}
            role="alert"
            className="rounded-lg border border-gold bg-white p-3 text-sm text-ink"
          >
            <p className="font-semibold">Some prices changed while you were on this page.</p>
            <ul className="mt-2 space-y-1">
              {priceChanges.map((c) => (
                <li key={c.id} className="flex justify-between gap-3">
                  <span>{c.name}</span>
                  <span className="shrink-0 font-semibold">
                    {c.fromCents !== null && (
                      <span className="mr-2 font-normal text-bark line-through">
                        {formatPrice(c.fromCents)}
                      </span>
                    )}
                    {formatPrice(c.toCents)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2">
              Your total is now <strong>{formatPrice(totalCents)}</strong>. Press Place order
              again to confirm it.
            </p>
          </div>
        )}

        {(serverError || tooMany) && (
          <p role="alert" className="rounded-lg border border-red-700 bg-white p-3 text-sm text-red-700">
            {tooMany
              ? `You can order up to ${MAX_UNITS} items. Please reduce your cart.`
              : serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={!status.open || submitting || tooMany}
          className="rounded-lg bg-forest px-3 py-3 text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/50 disabled:hover:bg-ink/15"
        >
          {!status.open ? "Closed right now" : submitting ? "Placing order..." : "Place order"}
        </button>
      </form>

      <aside
        aria-labelledby="checkout-summary"
        className="rounded-xl border border-gold/40 bg-cream p-5 md:sticky md:top-28"
      >
        <h2 id="checkout-summary" className="font-serif text-2xl text-forest">
          Your order
        </h2>
        <ul className="mt-4 space-y-2 text-sm">
          {rows.map(({ line, product }) =>
            product ? (
              <li key={line.id} className="flex justify-between gap-3">
                <span className="text-bark">
                  {product.name} &times; {line.qty}
                </span>
                <span className="shrink-0 font-semibold text-ink">
                  {formatPrice(product.price * line.qty)}
                </span>
              </li>
            ) : null
          )}
        </ul>
        <div className="mt-3 flex justify-between border-t border-gold/40 pt-2">
          <span className="font-semibold text-ink">Subtotal</span>
          <span className="font-bold text-ink">{formatPrice(totalCents)}</span>
        </div>
        <p className="mt-3 text-xs text-bark">Delivery is not included yet.</p>
        <Link href="/cart" className="mt-4 block text-center text-sm text-forest underline">
          Back to cart
        </Link>
      </aside>
    </div>
  );
}