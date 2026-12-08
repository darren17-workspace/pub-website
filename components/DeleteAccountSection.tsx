// components/DeleteAccountSection.tsx
"use client";

import { useState } from "react";
import FormField from "@/components/FormField";

export default function DeleteAccountSection() {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const ready = text.trim() === "DELETE";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    // Later: delete the account with Supabase here
    setDone(true);
  }

  return (
    <section
      aria-labelledby="delete-heading"
      className="rounded-xl border border-red-700/40 bg-cream p-5"
    >
      <h2 id="delete-heading" className="font-serif text-2xl text-forest">
        Delete my account
      </h2>
      <p className="mt-2 text-sm text-bark">
        This removes your personal details and saved addresses. We may keep
        order records that the law requires us to keep. This cannot be undone.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-4">
        <FormField
          id="delete-confirm"
          label="Type DELETE to confirm"
          value={text}
          onChange={(v) => {
            setText(v);
            setDone(false);
          }}
          onBlur={() => {}}
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={!ready}
          className="self-start rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/50 disabled:hover:bg-ink/15"
        >
          Delete my account
        </button>
        {done && (
          <p role="status" className="rounded-lg border border-gold bg-white p-3 text-sm text-ink">
            Account deletion opens soon. Nothing has been deleted.
          </p>
        )}
      </form>
    </section>
  );
}