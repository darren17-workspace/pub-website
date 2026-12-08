// app/account/page.tsx
import Link from "next/link";
import ProfileForm from "@/components/ProfileForm";
import AddressBook from "@/components/AddressBook";
import DeleteAccountSection from "@/components/DeleteAccountSection";
import { sampleProfile, sampleAddresses } from "@/lib/accountSamples";

export default function AccountPage() {
  return (
    <div className="mt-8 flex flex-col gap-8">
      <p className="rounded-lg border border-gold bg-cream p-3 text-sm text-ink">
        Demo data. Your real details will appear here once accounts open.
      </p>

      <ProfileForm initial={sampleProfile} />
      <AddressBook initial={sampleAddresses} />

      <section
        aria-labelledby="password-heading"
        className="rounded-xl border border-gold/40 bg-cream p-5"
      >
        <h2 id="password-heading" className="font-serif text-2xl text-forest">
          Password
        </h2>
        <p className="mt-2 text-sm text-bark">
          To change your password, we email you a reset link.
        </p>
        <Link
          href="/forgot-password"
          className="mt-3 inline-block text-sm text-forest underline"
        >
          Send me a reset link
        </Link>
      </section>

      <DeleteAccountSection />
    </div>
  );
}