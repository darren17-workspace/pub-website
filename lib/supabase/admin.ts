// lib/supabase/admin.ts
import "server-only";
import { createClient } from "@supabase/supabase-js";

// Full-access connection. Server code only. Never import this in a component
// that starts with "use client".
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("The Supabase admin connection is not configured.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}