"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type SearchBoxProps = {
  defaultValue?: string;
};

export default function SearchBox({ defaultValue = "" }: SearchBoxProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleaned = value.replace(/\s+/g, " ").trim();
    if (!cleaned) {
      setError("Type a drink name to search.");
      return;
    }

    setError("");
    router.push(`/search?q=${encodeURIComponent(cleaned)}`);
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full max-w-xl">
      <div className="flex gap-2">
        <label htmlFor="search-input" className="sr-only">
          Search drinks
        </label>
        <input
          id="search-input"
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError("");
          }}
          maxLength={50}
          placeholder="Search drinks, e.g. vodka"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "search-error" : undefined}
          className="min-w-0 flex-1 rounded-lg border border-gold/60 bg-white px-4 py-2.5 text-ink placeholder:text-bark/60 focus:outline-2 focus:outline-offset-2 focus:outline-forest"
        />
        <button
          type="submit"
          className="rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-cream transition hover:bg-leaf focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          Search
        </button>
      </div>
      {error && (
        <p id="search-error" role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}