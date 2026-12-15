"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/drinks", label: "Drinks" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

type Props = {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
};

// Pure rendering: no usePathname in here, so it can also serve as the fallback
function List({ pathname, variant, onNavigate }: Props & { pathname: string }) {
  if (variant === "desktop") {
    return (
      <>
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`group relative py-1 text-sm font-semibold transition-colors ${
                active ? "text-gold" : "text-white/90 hover:text-gold"
              }`}
            >
              {link.label}
              <span
                className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300 ${
                  active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`py-2 font-semibold ${
              active ? "text-gold" : "text-white/90 hover:text-gold"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

// The only piece that reads the URL
function ActiveList(props: Props) {
  const pathname = usePathname();
  return <List pathname={pathname} {...props} />;
}

export default function NavLinks(props: Props) {
  return (
    <Suspense fallback={<List pathname="" {...props} />}>
      <ActiveList {...props} />
    </Suspense>
  );
}