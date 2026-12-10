import { createClient } from "@/lib/supabase/server";

export type AdminStatus =
  | { status: "signedOut" }
  | { status: "notAdmin" }
  | { status: "admin"; userId: string };

export async function getAdminStatus(): Promise<AdminStatus> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { status: "signedOut" };

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return data?.role === "admin"
    ? { status: "admin", userId }
    : { status: "notAdmin" };
}

// Returns the user id if the signed-in user is an admin, otherwise null.
export async function requireAdmin(): Promise<string | null> {
  const result = await getAdminStatus();
  return result.status === "admin" ? result.userId : null;
}