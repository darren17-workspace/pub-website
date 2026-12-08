"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import {
  validateName,
  validatePhone,
  validateAddress,
  validateSaId,
} from "@/lib/checkoutValidation";
import { getTradingStatus, type TradingStatus } from "@/lib/hours";

const noopSubscribe = () => () => {};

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
  const { lines } = useCart();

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
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<TradingStatus>(() => getTradingStatus());

  // Re-check every 30 seconds so the page notices opening and closing time
  useEffect(() => {
    const timer = setInterval(() => setStatus(getTradingStatus()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const byId = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products]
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
  for (const row of rows) {
    if (row.orderable && row.product) {
      totalCents += row.product.price * row.line.qty;
    }
  }
  const hasProblem = rows.some((row) => !row.orderable);

  const errors = useMemo(() => check(values), [values]);
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  function update<K extends Key>(key: K, value: Fields[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setChecked(false);
  }
  function touch(key: Key) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, phone: true, address: true, idNumber: true, confirm: true });

    // Re-check the time at the moment of submit, in case the pub closed
    // while the person was filling in the form
    const now = getTradingStatus();
    setStatus(now);
    if (!now.open) return;

    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`checkout-${firstBad}`)?.focus();
      return;
    }
    // Later: save the order to Supabase here
    setChecked(true);
  }

  if (!ready) {
    return <p className="mt-8 text-bark">Loading your checkout...</p>;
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
          value={values.name}
          onChange={(v) => update("name", v)}
          onBlur={() => touch("name")}
          error={shown("name")}
          autoComplete="name"
        />
        <Field
          id="checkout-phone"
          label="Cellphone number"
          hint="The driver will call this number."
          value={values.phone}
          onChange={(v) => update("phone", v)}
          onBlur={() => touch("phone")}
          error={shown("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="071 234 5678"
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

        <button
          type="submit"
          disabled={!status.open}
          className="rounded-lg bg-forest px-3 py-3 text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/50 disabled:hover:bg-ink/15"
        >
          {status.open ? "Check my details" : "Closed right now"}
        </button>

        {checked && status.open && (
          <p role="status" className="rounded-lg border border-gold bg-white p-3 text-sm text-ink">
            Your details look good. Placing orders opens soon. Nothing has been
            sent or charged.
          </p>
        )}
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
                  {product.name} × {line.qty}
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