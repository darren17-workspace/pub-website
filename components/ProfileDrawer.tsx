// components/ProfileDrawer.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SignedInUser } from "@/lib/useAuth";

type Props = {
  open: boolean;
  user: SignedInUser;
  onClose: () => void;
};

function initialsOf(user: SignedInUser): string {
  const first = user.firstName.trim()[0] ?? "";
  const last = user.surname.trim()[0] ?? "";
  const letters = first + last || user.email.trim()[0] || "?";
  return letters.toUpperCase();
}

const linkClass =
  "block rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold";

export default function ProfileDrawer({ open, user, onClose }: Props) {
  const router = useRouter();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // While open: lock page scroll, keep focus inside, close on Escape,
  // and give focus back to whatever opened the panel
  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;

      const items = panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setError("");
    try {
      const supabase = createClient();
      // "local" signs out this browser only. The cart is not touched.
      const { error: err } = await supabase.auth.signOut({ scope: "local" });
      if (err) {
        setError("Could not sign out. Please try again.");
        return;
      }
      onClose();
      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setSigningOut(false);
    }
  }

  const fullName = `${user.firstName} ${user.surname}`.trim() || user.email;

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} inert={!open}>
      {/* Dark area: click to close */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        id="profile-drawer"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Your profile"
        className={`absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-ink text-white shadow-2xl transition-transform duration-300 motion-reduce:transition-none ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-end p-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close profile menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-white/80 transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col items-center px-6 pb-6">
          <div
            aria-hidden="true"
            className="flex h-24 w-24 items-center justify-center rounded-full bg-gold text-3xl font-bold text-forest"
          >
            {initialsOf(user)}
          </div>
          <p className="mt-4 break-words text-center font-serif text-xl">{fullName}</p>
          <p className="mt-1 break-all text-center text-sm text-white/60">{user.email}</p>
        </div>

        <nav aria-label="Account" className="flex flex-col gap-1 border-t border-white/10 px-4 py-4">
          <Link href="/account" onClick={onClose} className={linkClass}>
            My account
          </Link>
          <Link href="/account/orders" onClick={onClose} className={linkClass}>
            My orders
          </Link>
        </nav>

        <div className="border-t border-white/10 px-4 py-4">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full rounded-lg border border-white/30 px-3 py-2.5 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-300">
              {error}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}