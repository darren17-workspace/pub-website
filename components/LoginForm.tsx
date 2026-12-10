"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import FormField from "@/components/FormField";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/authValidation";
import { safeNext } from "@/lib/safeNext";

type Fields = { email: string; password: string };
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;

const ORDER: Key[] = ["email", "password"];

// "" on the server, the real address bar text in the browser
const noopSubscribe = () => () => {};

function check(f: Fields): Errors {
  const errors: Errors = {};
  const email = validateEmail(f.email);
  if (!email.ok) errors.email = email.error;
  if (f.password.length === 0) errors.password = "Enter your password.";
  return errors;
}

function messageFor(error: { code?: string; status?: number }): string {
  if (error.code === "invalid_credentials") return "Email or password is incorrect.";
  if (error.code === "email_not_confirmed") {
    return "Please confirm your email first. Check your inbox for the link.";
  }
  if (error.code === "over_request_rate_limit" || error.status === 429) {
    return "Too many attempts. Please wait a while and try again.";
  }
  return "We could not sign you in. Please try again.";
}

export default function LoginForm() {
  const router = useRouter();
  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => ""
  );
  const params = new URLSearchParams(search);
  const linkProblem = params.get("error") === "link";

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError("");
    setTouched({ email: true, password: true });

    const firstBad = ORDER.find((key) => errors[key]);
    if (firstBad) {
      document.getElementById(`login-${firstBad}`)?.focus();
      return;
    }

    const email = validateEmail(values.email);
    if (!email.ok) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: values.password,
      });
      if (error) {
        setFormError(messageFor(error));
        return;
      }
      const next = safeNext(new URLSearchParams(window.location.search).get("next"));
      router.push(next);
      router.refresh();
    } catch {
      setFormError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 flex flex-col gap-5 rounded-xl border border-gold/40 bg-cream p-5"
    >
      {linkProblem && (
        <p role="alert" className="rounded-lg border border-gold bg-white p-3 text-sm text-ink">
          That link has expired or was already used. Please sign in, or ask for
          a new link if you were resetting your password.
        </p>
      )}

      <FormField
        id="login-email"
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
        id="login-password"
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
        <p>
          New here?{" "}
          <Link href="/register" className="text-forest underline">
            Create an account
          </Link>
        </p>
        <p>
          <Link href="/admin/login" className="text-forest underline">
            Admin? Sign in here
          </Link>
        </p>
      </div>
    </form>
  );
}