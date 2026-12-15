import type { Metadata } from "next";
import { Suspense } from "react";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description: "Create an account to order drinks and track your orders.",
  robots: { index: false },
};

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Register</h1>
      <p className="mt-2 text-bark">
        You must be 18 or older. We use your details only to process your orders.
      </p>
      <Suspense fallback={<p className="mt-8 text-bark">Loading the form...</p>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}