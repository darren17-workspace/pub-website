// lib/auth/requireUser.ts
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Use at the top of a server page or layout that needs a signed-in person.
// Example: const user = await requireUser("/checkout");
export async function requireUser(nextPath: string) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return claims;
}