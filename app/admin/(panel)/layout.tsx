import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminShell from "@/components/AdminShell";
import { getAdminStatus } from "@/lib/requireAdmin";

async function Guard({ children }: { children: React.ReactNode }) {
  await connection(); // admin pages are always request-time
  const admin = await getAdminStatus();
  if (admin.status === "signedOut") redirect("/admin/login");
  if (admin.status === "notAdmin") notFound();

  return <AdminShell>{children}</AdminShell>;
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-bark">Loading...</p>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}