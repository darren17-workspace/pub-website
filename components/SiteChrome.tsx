"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

type Props = {
  header: React.ReactNode;
  footer: React.ReactNode;
  extras: React.ReactNode; // back-to-top button and age pop-up
  children: React.ReactNode;
};

function Gate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  return isAdmin ? null : <>{children}</>;
}

// Shows its content on the customer site and nothing on admin pages.
// Only this small piece reads the address, so the pages themselves are never
// held up waiting for it. For pages with a changing part in the address (such as
// a drink's id) the server cannot know the address yet, so it sends the fallback
// and the browser then decides.
function SiteOnly({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <Suspense fallback={fallback}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

// Wraps the customer site. Admin pages get none of it.
// The header, footer and extras are built in layout.tsx (a server file)
// and only shown or hidden here.
export default function SiteChrome({ header, footer, extras, children }: Props) {
  return (
    <>
      <SiteOnly fallback={header}>{header}</SiteOnly>
      <div className="flex-1">{children}</div>
      <SiteOnly>{footer}</SiteOnly>
      <SiteOnly>{extras}</SiteOnly>
    </>
  );
}