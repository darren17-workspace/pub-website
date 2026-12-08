import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your account to order drinks and see your orders.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Sign in</h1>
      <LoginForm />
    </main>
  );
}