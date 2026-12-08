// components/AccountNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/account", label: "Profile" },
  { href: "/account/orders", label: "My orders" },
];

export default function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account" className="mt-6 flex gap-2 border-b border-gold/40">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-forest ${
              active
                ? "border-forest text-forest"
                : "border-transparent text-bark hover:text-forest"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}