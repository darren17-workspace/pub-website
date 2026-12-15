// components/ProfileForm.tsx
"use client";

import { useMemo, useState } from "react";
import FormField from "@/components/FormField";
import { validateName, validatePhone } from "@/lib/checkoutValidation";
import { formatPhoneInput } from "@/lib/phone";

type Profile = {
  firstName: string;
  surname: string;
  email: string;
  phone: string;
  dob: string;
};
type Key = "firstName" | "surname" | "phone";
type Errors = Partial<Record<Key, string>>;

const ORDER: Key[] = ["firstName", "surname", "phone"];

// Reuses the shared name check, with wording for each field
function namePart(input: string, label: string): string | undefined {
  const result = validateName(input);
  if (result.ok) return undefined;
  return result.error === "Enter your full name." ? `Enter your ${label}.` : result.error;
}

function check(v: Record<Key, string>): Errors {
  const errors: Errors = {};
  const firstName = namePart(v.firstName, "first name");
  const surname = namePart(v.surname, "surname");
  const phone = validatePhone(v.phone);
  if (firstName) errors.firstName = firstName;
  if (surname) errors.surname = surname;
  if (!phone.ok) errors.phone = phone.error;
  return errors;
}

function Locked({ id, label, value, hint }: { id: string; label: string; value: string; hint: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <p id={`${id}-hint`} className="text-xs text-bark">
        {hint}
      </p>
      <input
        id={id}
        value={value}
        readOnly
        aria-readonly="true"
        aria-describedby={`${id}-hint`}
        className="mt-1 w-full cursor-not-allowed rounded-lg border border-forest/20 bg-ink/5 px-3 py-2 text-ink/70"
      />
    </div>
  );
}

export default function ProfileForm({ initial }: { initial: Profile }) {
  const [values, setValues] = useState<Record<Key, string>>({
    firstName: initial.firstName,
    surname: initial.surname,
    phone: formatPhoneInput(initial.phone),
  });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [done, setDone] = useState(false);

  const errors = useMemo(() => check(values), [values]);
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  function update(key: Key, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setDone(false);
  }
  function touch(key: Key) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ firstName: true, surname: true, phone: true });
    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`profile-${firstBad}`)?.focus();
      return;
    }
    // Later: save the changes with Supabase here
    setDone(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="profile-heading"
      className="flex flex-col gap-5 rounded-xl border border-gold/40 bg-cream p-5"
    >
      <h2 id="profile-heading" className="font-serif text-2xl text-forest">
        Your details
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="profile-firstName"
          label="First name"
          value={values.firstName}
          onChange={(v) => update("firstName", v)}
          onBlur={() => touch("firstName")}
          error={shown("firstName")}
          autoComplete="given-name"
          maxLength={50}
        />
        <FormField
          id="profile-surname"
          label="Surname"
          value={values.surname}
          onChange={(v) => update("surname", v)}
          onBlur={() => touch("surname")}
          error={shown("surname")}
          autoComplete="family-name"
          maxLength={50}
        />
      </div>

      <FormField
        id="profile-phone"
        label="Cellphone number"
        hint="The driver will call this number."
        value={values.phone}
        onChange={(v) => update("phone", formatPhoneInput(v))}
        onBlur={() => touch("phone")}
        error={shown("phone")}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
      />

      <Locked
        id="profile-email"
        label="Email address"
        value={initial.email}
        hint="This is how you sign in. Contact us to change it."
      />
      <Locked
        id="profile-dob"
        label="Date of birth"
        value={initial.dob}
        hint="Used to confirm you are 18 or older, so it cannot be changed here."
      />

      <button
        type="submit"
        className="rounded-lg bg-forest px-3 py-3 text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        Save changes
      </button>

      {done && (
        <p role="status" className="rounded-lg border border-gold bg-white p-3 text-sm text-ink">
          Your details look good. Saving opens soon. Nothing has been changed.
        </p>
      )}
    </form>
  );
}