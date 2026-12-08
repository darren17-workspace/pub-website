"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import FormField from "@/components/FormField";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/authValidation";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);

  const result = useMemo(() => validateEmail(email), [email]);
  const error = touched && !result.ok ? result.error : undefined;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError("");
    setTouched(true);
    if (!result.ok) {
      document.getElementById("forgot-email")?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.resetPasswordForEmail(result.value, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (err && (err.code === "over_email_send_rate_limit" || err.status === 429)) {
        setFormError("Too many attempts. Please wait a while and try again.");
        return;
      }
      // Same message whether or not the email has an account
      setSent(true);
    } catch {
      setFormError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="mt-8 rounded-xl border border-gold/40 bg-cream p-6">
        <h2 className="font-serif text-2xl text-forest">Check your email</h2>
        <p className="mt-2 text-bark">
          If an account exists for that email, a reset link is on its way.
          Please open it on this same phone or computer, in the same browser
          you used here.
        </p>
        <Link href="/login" className="mt-4 inline-block text-sm text-forest underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 flex flex-col gap-5 rounded-xl border border-gold/40 bg-cream p-5"
    >
      <FormField
        id="forgot-email"
        label="Email address"
        value={email}
        onChange={(v) => {
          setEmail(v);
          setFormError("");
        }}
        onBlur={() => setTouched(true)}
        error={error}
        type="email"
        inputMode="email"
        autoComplete="email"
      />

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
        {submitting ? "Sending..." : "Send reset link"}
      </button>

      <p className="text-center text-sm text-bark">
        Remembered it?{" "}
        <Link href="/login" className="text-forest underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}