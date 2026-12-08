// components/AddressBook.tsx
"use client";

import { useState } from "react";
import FormField from "@/components/FormField";
import { validateAddress } from "@/lib/checkoutValidation";

type Saved = { id: string; label: string; address: string };

const MAX = 5;

export default function AddressBook({ initial }: { initial: Saved[] }) {
  const [list, setList] = useState<Saved[]>(initial);
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [touched, setTouched] = useState(false);

  const result = validateAddress(address);
  let error: string | undefined;
  if (!result.ok) {
    error = result.error;
  } else if (list.some((a) => a.address.toLowerCase() === result.value.toLowerCase())) {
    error = "You have already saved this address.";
  } else if (list.length >= MAX) {
    error = `You can save up to ${MAX} addresses. Remove one first.`;
  }
  const shownError = touched ? error : undefined;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (error || !result.ok) {
      document.getElementById("address-new")?.focus();
      return;
    }
    // Later: save the address with Supabase here
    setList((l) => [
      ...l,
      { id: String(Date.now()), label: label.trim() || "Address", address: result.value },
    ]);
    setLabel("");
    setAddress("");
    setTouched(false);
  }

  function remove(id: string) {
    // Later: delete the address with Supabase here
    setList((l) => l.filter((a) => a.id !== id));
  }

  return (
    <section
      aria-labelledby="addresses-heading"
      className="rounded-xl border border-gold/40 bg-cream p-5"
    >
      <h2 id="addresses-heading" className="font-serif text-2xl text-forest">
        Saved addresses
      </h2>

      {list.length === 0 ? (
        <p className="mt-3 text-sm text-bark">You have no saved addresses yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {list.map((a) => (
            <li
              key={a.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-gold/40 bg-white p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{a.label}</p>
                <p className="text-sm text-bark">{a.address}</p>
              </div>
              <button
                type="button"
                onClick={() => remove(a.id)}
                aria-label={`Remove saved address ${a.label}`}
                className="shrink-0 text-sm text-forest underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} noValidate className="mt-5 flex flex-col gap-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-bark">
          Add an address
        </h3>
        <FormField
          id="address-label"
          label="Label (optional)"
          hint="For example Home or Work."
          value={label}
          onChange={setLabel}
          onBlur={() => {}}
          maxLength={30}
        />
        <FormField
          id="address-new"
          label="Delivery address"
          hint="Stand or house number, street, area and extension."
          value={address}
          onChange={(v) => {
            setAddress(v);
            setTouched(false);
          }}
          onBlur={() => address.length > 0 && setTouched(true)}
          error={shownError}
          autoComplete="street-address"
          maxLength={200}
        />
        <button
          type="submit"
          className="self-start rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          Save address
        </button>
      </form>
    </section>
  );
}