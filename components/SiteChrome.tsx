"use client";

import { usePathname } from "next/navigation";

type Props = {
  header: React.ReactNode;
  footer: React.ReactNode;
  extras: React.ReactNode; // back-to-top button and age pop-up
  children: React.ReactNode;
};

// Wraps the customer site. Admin pages get none of it.
// The header, footer and extras are built in layout.tsx (a server file)
// and only shown or hidden here.
export default function SiteChrome({ header, footer, extras, children }: Props) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) return <>{children}</>;

  return (
    <>
      {header}
      <div className="flex-1">{children}</div>
      {footer}
      {extras}
    </>
  );
}