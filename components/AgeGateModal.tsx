"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const COOKIE_NAME = "age_verified";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export default function AgeGateModal() {
  const [open, setOpen] = useState(true);
  const [denied, setDenied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Lock page scrolling while the gate is open
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Move keyboard focus into the pop-up whenever its content changes
  useEffect(() => {
    if (!open) return;
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [open, denied]);

  // Keep Tab inside the pop-up
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab") return;
    const buttons = dialogRef.current?.querySelectorAll<HTMLElement>("button");
    if (!buttons || buttons.length === 0) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function confirmAge() {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NAME}=yes; max-age=${THIRTY_DAYS}; path=/; SameSite=Lax${secure}`;
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-forest/95 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-title"
        onKeyDown={onKeyDown}
        className="w-full max-w-md rounded-2xl border border-gold bg-cream p-8 text-center shadow-2xl"
      >
        {denied ? (
          <>
            <h2 id="age-title" className="font-serif text-3xl text-forest">
              Sorry
            </h2>
            <p className="mt-3 text-bark">
              You must be 18 or older to enter this site.
            </p>
            <button
              type="button"
              onClick={() => setDenied(false)}
              className="mt-6 rounded-lg border border-forest px-6 py-2.5 text-sm font-semibold uppercase tracking-wide text-forest transition hover:bg-forest hover:text-cream"
            >
              Back
            </button>
          </>
        ) : (
          <>
            <h2 id="age-title" className="font-serif text-3xl text-forest">
              Are you 18 or older?
            </h2>
            <p className="mt-3 text-bark">
              This site shows alcohol. You must be of legal drinking age to
              enter.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={confirmAge}
                className="rounded-lg bg-forest px-6 py-2.5 text-sm font-semibold uppercase tracking-wide text-cream transition hover:bg-leaf"
              >
                Yes, I am 18 or older
              </button>
              <button
                type="button"
                onClick={() => setDenied(true)}
                className="rounded-lg border border-forest px-6 py-2.5 text-sm font-semibold uppercase tracking-wide text-forest transition hover:bg-forest hover:text-cream"
              >
                No
              </button>
            </div>
            <p className="mt-5 text-xs text-bark">
              Please drink responsibly.
            </p>
          </>
        )}
      </div>
    </div>
  );
}