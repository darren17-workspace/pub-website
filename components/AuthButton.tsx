// components/AuthButton.tsx
"use client";

import OutlineButton from "@/components/OutlineButton";
import type { AuthState } from "@/lib/useAuth";

type Props = {
  auth: AuthState;
  expanded: boolean;
  onOpenProfile: () => void;
};

export default function AuthButton({ auth, expanded, onOpenProfile }: Props) {
  if (auth.status === "loading") {
    return <span aria-hidden="true" className="inline-block h-10 w-40" />;
  }

  if (auth.status === "signedOut") {
    return <OutlineButton href="/login">Sign in / Register</OutlineButton>;
  }

  const label = auth.firstName || auth.email.split("@")[0] || "Account";

  return (
    <button
      type="button"
      onClick={onOpenProfile}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls="profile-drawer"
      className="inline-flex items-center justify-center rounded-lg border border-gold px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-gold transition-colors hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <span className="max-w-[9rem] truncate">{label}</span>
    </button>
  );
}