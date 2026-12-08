// app/account/layout.tsx
import type { Metadata } from "next";
import AccountNav from "@/components/AccountNav";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">My account</h1>
      <AccountNav />
      {children}
    </main>
  );
}