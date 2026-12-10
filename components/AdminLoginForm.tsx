"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import FormField from "@/components/FormField";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/authValidation";

type Fields = { email: string; password: string };
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;

const ORDER: Key[] = ["email", "password"];
const GENERIC = "Email or password is incorrect.";
// True only when running `npm run dev`. Real visitors never see the details.
const DEV = process.env.NODE_ENV !== "production";

function check(f: Fields): Errors {
  const errors: Errors = {};
  const email = validateEmail(f.email);
  if (!email.ok) errors.email = email.error;
  if (f.password.length === 0) errors.password = "Enter your password.";
  return errors;
}

export default function AdminLoginForm() {
  const [values, setValues] = useState<Fields>({ email: "", password: "" });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const errors = useMemo(() => check(values), [values]);
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  function update(key: Key, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setFormError("");
  }
  function touch(key: Key) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  function fail(publicMessage: string, devDetail: string) {
    console.error("Admin sign-in failed:", devDetail);
    setFormError(DEV ? `${publicMessage} [dev detail: ${devDetail}]` : publicMessage);
    setSubmitting(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError("");
    setTouched({ email: true, password: true });

    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`admin-login-${firstBad}`)?.focus();
      return;
    }
    const email = validateEmail(values.email);
    if (!email.ok) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: values.password,
      });

      if (error || !data.user) {
        if (error?.code === "over_request_rate_limit" || error?.status === 429) {
          fail("Too many attempts. Please wait a while and try again.", "rate limited");
        } else if (error?.code === "email_not_confirmed") {
          fail("Please confirm your email first. Check your inbox for the link.", "email not confirmed");
        } else {
          fail(GENERIC, `step 1 (password check) failed: ${error?.code ?? "no user"} / ${error?.message ?? ""}`);
        }
        return;
      }

      // Signed in. Now check the role. A non-admin is signed straight back
      // out and sees the same message as a wrong password.
      const { data: profile, error: roleError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (roleError) {
        await supabase.auth.signOut();
        fail(GENERIC, `step 2 (reading role) failed: ${roleError.code} / ${roleError.message}`);
        return;
      }
      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        fail(GENERIC, `step 2 worked but role is "${profile?.role}", not "admin"`);
        return;
      }

      // Full page load, so the server sees the new session straight away.
      // The button stays on "Signing in..." until the page changes.
      window.location.assign("/admin");
    } catch (err) {
      fail(
        "Something went wrong. Check your connection and try again.",
        `unexpected error: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
      <FormField
        id="admin-login-email"
        label="Admin email"
        value={values.email}
        onChange={(v) => update("email", v)}
        onBlur={() => touch("email")}
        error={shown("email")}
        type="email"
        inputMode="email"
        autoComplete="email"
      />
      <FormField
        id="admin-login-password"
        label="Password"
        value={values.password}
        onChange={(v) => update("password", v)}
        onBlur={() => touch("password")}
        error={shown("password")}
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        maxLength={72}
      />

      <label className="flex items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={showPassword}
          onChange={(e) => setShowPassword(e.target.checked)}
          className="h-4 w-4 accent-forest"
        />
        Show password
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
        {submitting ? "Signing in..." : "Sign in"}
      </button>

      <div className="flex flex-col items-center gap-1 text-sm text-bark">
        <Link href="/forgot-password" className="text-forest underline">
          Forgot your password?
        </Link>
        <Link href="/login" className="text-forest underline">
          Customer sign in
        </Link>
      </div>
    </form>
  );
}