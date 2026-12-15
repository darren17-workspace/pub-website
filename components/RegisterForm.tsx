"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import FormField from "@/components/FormField";
import { createClient } from "@/lib/supabase/client";
import { validateName, validatePhone } from "@/lib/checkoutValidation";
import { formatPhoneInput } from "@/lib/phone";
import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateDob,
} from "@/lib/authValidation";

type Fields = {
  firstName: string;
  surname: string;
  email: string;
  phone: string;
  dob: string;
  password: string;
  confirmPassword: string;
  privacy: boolean;
};
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;

const ORDER: Key[] = [
  "firstName",
  "surname",
  "email",
  "phone",
  "dob",
  "password",
  "confirmPassword",
  "privacy",
];

// Reuses the shared name check, with wording for each field
function namePart(input: string, label: string): string | undefined {
  const result = validateName(input);
  if (result.ok) return undefined;
  return result.error === "Enter your full name." ? `Enter your ${label}.` : result.error;
}

function check(f: Fields): Errors {
  const errors: Errors = {};
  const firstName = namePart(f.firstName, "first name");
  const surname = namePart(f.surname, "surname");
  const email = validateEmail(f.email);
  const phone = validatePhone(f.phone);
  const dob = validateDob(f.dob);
  const password = validatePassword(f.password);
  const match = validatePasswordMatch(f.password, f.confirmPassword);
  if (firstName) errors.firstName = firstName;
  if (surname) errors.surname = surname;
  if (!email.ok) errors.email = email.error;
  if (!phone.ok) errors.phone = phone.error;
  if (!dob.ok) errors.dob = dob.error;
  if (!password.ok) errors.password = password.error;
  if (!match.ok) errors.confirmPassword = match.error;
  if (!f.privacy) errors.privacy = "Please accept the privacy policy to continue.";
  return errors;
}

// General messages only. Never show raw error text or say which email exists.
function messageFor(error: { code?: string; status?: number }): string {
  if (
    error.code === "over_email_send_rate_limit" ||
    error.code === "over_request_rate_limit" ||
    error.status === 429
  ) {
    return "Too many attempts. Please wait a while and try again.";
  }
  if (error.code === "weak_password") {
    return "That password is too weak. Choose a longer one with a letter and a number.";
  }
  return "We could not create your account. Check your details and try again.";
}

export default function RegisterForm() {
  const [values, setValues] = useState<Fields>({
    firstName: "",
    surname: "",
    email: "",
    phone: "",
    dob: "",
    password: "",
    confirmPassword: "",
    privacy: false,
  });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const errors = useMemo(() => check(values), [values]);
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  function update<K extends Key>(key: K, value: Fields[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setFormError("");
  }
  function touch(key: Key) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError("");
    setTouched(Object.fromEntries(ORDER.map((k) => [k, true])));

    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`register-${firstBad}`)?.focus();
      return;
    }

    // Cleaned values (trimmed names, lowercase email, phone as 0xxxxxxxxx)
    const first = validateName(values.firstName);
    const sur = validateName(values.surname);
    const email = validateEmail(values.email);
    const phone = validatePhone(values.phone);
    if (!first.ok || !sur.ok || !email.ok || !phone.ok) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: email.value,
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
          data: {
            first_name: first.value,
            surname: sur.value,
            phone: phone.value,
            dob: values.dob,
          },
        },
      });
      if (error) {
        setFormError(messageFor(error));
        return;
      }
      setSentTo(email.value);
    } catch {
      setFormError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sentTo) {
    return (
      <div role="status" className="mt-8 rounded-xl border border-gold/40 bg-cream p-6">
        <h2 className="font-serif text-2xl text-forest">Check your email</h2>
        <p className="mt-2 text-bark">
          We have sent a message to {sentTo}. Open the link in it to finish
          signing up. Please open it on this same phone or computer, in the
          same browser you used here.
        </p>
        <p className="mt-2 text-sm text-bark">
          Nothing in your inbox? Check your spam folder. If you already have an
          account with this email, no new link is sent. Please{" "}
          <Link href="/login" className="text-forest underline">
            sign in
          </Link>{" "}
          or{" "}
          <Link href="/forgot-password" className="text-forest underline">
            reset your password
          </Link>
          .
        </p>
      </div>
    );
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const pwType = showPasswords ? "text" : "password";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 flex flex-col gap-5 rounded-xl border border-gold/40 bg-cream p-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="register-firstName"
          label="First name"
          value={values.firstName}
          onChange={(v) => update("firstName", v)}
          onBlur={() => touch("firstName")}
          error={shown("firstName")}
          autoComplete="given-name"
          maxLength={50}
        />
        <FormField
          id="register-surname"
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
        id="register-email"
        label="Email address"
        value={values.email}
        onChange={(v) => update("email", v)}
        onBlur={() => touch("email")}
        error={shown("email")}
        type="email"
        inputMode="email"
        autoComplete="email"
      />
      <FormField
        id="register-phone"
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
      />
      <FormField
        id="register-dob"
        label="Date of birth"
        hint="You must be 18 or older."
        value={values.dob}
        onChange={(v) => update("dob", v)}
        onBlur={() => touch("dob")}
        error={shown("dob")}
        type="date"
        autoComplete="bday"
        max={todayIso}
      />
      <FormField
        id="register-password"
        label="Password"
        hint="At least 8 characters, with a letter and a number."
        value={values.password}
        onChange={(v) => update("password", v)}
        onBlur={() => touch("password")}
        error={shown("password")}
        type={pwType}
        autoComplete="new-password"
        maxLength={72}
      />
      <FormField
        id="register-confirmPassword"
        label="Confirm password"
        value={values.confirmPassword}
        onChange={(v) => update("confirmPassword", v)}
        onBlur={() => touch("confirmPassword")}
        error={shown("confirmPassword")}
        type={pwType}
        autoComplete="new-password"
        maxLength={72}
      />

      <label className="flex items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={showPasswords}
          onChange={(e) => setShowPasswords(e.target.checked)}
          className="h-4 w-4 accent-forest"
        />
        Show passwords
      </label>

      <div>
        <label className="flex items-start gap-3 text-sm text-ink">
          <input
            id="register-privacy"
            type="checkbox"
            checked={values.privacy}
            onChange={(e) => update("privacy", e.target.checked)}
            onBlur={() => touch("privacy")}
            aria-invalid={!!shown("privacy")}
            aria-describedby={shown("privacy") ? "register-privacy-error" : undefined}
            className="mt-1 h-4 w-4 accent-forest"
          />
          <span>
            I have read the{" "}
            <Link href="/privacy" className="text-forest underline">
              privacy policy
            </Link>{" "}
            and I am 18 or older.
          </span>
        </label>
        {shown("privacy") && (
          <p id="register-privacy-error" role="alert" className="mt-1 text-sm text-red-700">
            {shown("privacy")}
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className="rounded-lg border border-red-700 bg-white p-3 text-sm text-red-700">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-forest px-3 py-3 text-sm font-semibold text-cream transition hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/50 disabled:hover:bg-ink/15"
      >
        {submitting ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-bark">
        Already have an account?{" "}
        <Link href="/login" className="text-forest underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}