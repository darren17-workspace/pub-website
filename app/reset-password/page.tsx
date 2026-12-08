import type { Metadata } from "next";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Set a new password for your account.",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Choose a new password</h1>
      <ResetPasswordForm />
    </main>
  );
}