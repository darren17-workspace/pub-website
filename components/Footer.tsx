import Link from "next/link";
import { site } from "@/lib/site";

const links = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/drinks", label: "Drinks" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  const phoneDigits = site.phone.replace(/[^\d+]/g, "");

  return (
    <footer className="border-t border-white/15 bg-gradient-to-br from-[#5e5a67] to-[#46424f] text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl text-gold">{site.name}</p>
          <p className="mt-2 text-sm text-sand">
            Drinks and events. Booze and food sold at the pub.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="font-semibold uppercase tracking-wide text-gold">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-semibold uppercase tracking-wide text-gold">Find us</p>
          <address className="mt-3 text-sm not-italic text-sand">
            {site.streetAddress}
            <br />
            {site.area}
          </address>
          {phoneDigits && (
            <p className="mt-2 text-sm">
              <a href={`tel:${phoneDigits}`} className="hover:underline">
                {site.phone}
              </a>
            </p>
          )}
          <p className="mt-3 flex gap-4 text-sm">
            <a href={site.tiktok} target="_blank" rel="noopener noreferrer" className="underline">
              TikTok
            </a>
            <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="underline">
              Facebook
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-cream/20">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-sand sm:px-6">
          Not for persons under 18. Please drink responsibly. Don&apos;t drink and drive.
          <span className="mt-1 block">© {site.name}</span>
        </p>
      </div>
    </footer>
  );
}