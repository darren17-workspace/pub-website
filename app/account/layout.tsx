// app/account/layout.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import AccountNav from "@/components/AccountNav";
import { requireUser } from "@/lib/auth/requireUser";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

async function Guard({ children }: { children: React.ReactNode }) {
  // Second lock: signed-out visitors are sent to log in
  await requireUser("/account");

  return (
    <>
      <AccountNav />
      {children}
    </>
  );
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">My account</h1>
      <Suspense fallback={<p className="mt-8 text-bark">Loading...</p>}>
        <Guard>{children}</Guard>
      </Suspense>
    </main>
  );
}