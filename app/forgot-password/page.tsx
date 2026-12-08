import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a link to reset your password.",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Forgot your password?</h1>
      <p className="mt-2 text-bark">
        Enter the email you registered with and we will send you a link to
        choose a new password.
      </p>
      <ForgotPasswordForm />
    </main>
  );
}