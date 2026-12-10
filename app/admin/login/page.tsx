import type { Metadata } from "next";
import AdminLoginForm from "@/components/AdminLoginForm";
import AdminLogoPanel from "@/components/AdminLogoPanel";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false },
};

export default function AdminLoginPage() {
  return (
    // fixed + inset-0 covers the whole screen, so the normal site header and
    // footer are hidden behind this page
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-cream">
      <div className="grid min-h-full md:grid-cols-2">
        {/* Left: animated logo */}
        <AdminLogoPanel />

        {/* Right: sign-in details */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-sm">
            <h1 className="font-serif text-4xl text-forest">Admin sign in</h1>
            <p className="mt-2 text-sm text-bark">
              Staff only. Sign in to manage drinks, prices and pictures.
            </p>
            <AdminLoginForm />
          </div>
        </section>
      </div>
    </div>
  );
}