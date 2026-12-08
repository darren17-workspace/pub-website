"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import FormField from "@/components/FormField";
import { createClient } from "@/lib/supabase/client";
import { validatePassword, validatePasswordMatch } from "@/lib/authValidation";

type Fields = { password: string; confirmPassword: string };
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;

const ORDER: Key[] = ["password", "confirmPassword"];

function check(f: Fields): Errors {
  const errors: Errors = {};
  const password = validatePassword(f.password);
  const match = validatePasswordMatch(f.password, f.confirmPassword);
  if (!password.ok) errors.password = password.error;
  if (!match.ok) errors.confirmPassword = match.error;
  return errors;
}

export default function ResetPasswordForm() {
  const [values, setValues] = useState<Fields>({ password: "", confirmPassword: "" });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [expired, setExpired] = useState(false);
  const [done, setDone] = useState(false);

  const errors = useMemo(() => check(values), [values]);
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  function update(key: Key, value: string) {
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
    setTouched({ password: true, confirmPassword: true });

    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`reset-${firstBad}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: values.password });
      if (error) {
        if (error.code === "same_password") {
          setFormError("Choose a password you have not used before.");
        } else if (error.code === "weak_password") {
          setFormError("That password is too weak. Choose a longer one with a letter and a number.");
        } else if (
          error.code === "session_not_found" ||
          error.code === "not_authenticated" ||
          error.message.toLowerCase().includes("session")
        ) {
          setExpired(true);
        } else {
          setFormError("We could not change your password. Please try again.");
        }
        return;
      }
      setDone(true);
    } catch {
      setFormError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="mt-8 rounded-xl border border-gold/40 bg-cream p-6">
        <h2 className="font-serif text-2xl text-forest">Password changed</h2>
        <p className="mt-2 text-bark">Your new password is saved and you are signed in.</p>
        <Link href="/" className="mt-4 inline-block text-sm text-forest underline">
          Continue to the site
        </Link>
      </div>
    );
  }

  if (expired) {
    return (
      <div role="alert" className="mt-8 rounded-xl border border-gold/40 bg-cream p-6">
        <h2 className="font-serif text-2xl text-forest">This link has expired</h2>
        <p className="mt-2 text-bark">
          The reset link was already used or is too old. Please ask for a new one.
        </p>
        <Link href="/forgot-password" className="mt-4 inline-block text-sm text-forest underline">
          Get a new reset link
        </Link>
      </div>
    );
  }

  const pwType = showPasswords ? "text" : "password";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 flex flex-col gap-5 rounded-xl border border-gold/40 bg-cream p-5"
    >
      <FormField
        id="reset-password"
        label="New password"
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
        id="reset-confirmPassword"
        label="Confirm new password"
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
        {submitting ? "Saving..." : "Save new password"}
      </button>

      <p className="text-center text-sm text-bark">
        <Link href="/login" className="text-forest underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}