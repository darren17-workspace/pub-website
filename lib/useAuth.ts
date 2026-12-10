// lib/useAuth.ts
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type SignedInUser = {
  userId: string;
  email: string;
  firstName: string;
  surname: string;
  role: "customer" | "admin";
};

export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | ({ status: "signedIn" } & SignedInUser);

type Basic = { userId: string; email: string; firstName: string; surname: string };
type ProfileRow = { userId: string; firstName: string; surname: string; role: "customer" | "admin" };

// Reports who is signed in, for showing the right buttons.
// This is for display only. Real protection happens on the server.
export function useAuth(): AuthState {
  const [basic, setBasic] = useState<Basic | null | undefined>(undefined);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  // 1. Session: fires straight away, then on every sign-in, sign-out or refresh.
  //    Only sets state here. Never call the database inside this listener.
  useEffect(() => {
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (!user) {
        setBasic(null);
        return;
      }
      const meta = user.user_metadata ?? {};
      setBasic({
        userId: user.id,
        email: user.email ?? "",
        firstName: typeof meta.first_name === "string" ? meta.first_name : "",
        surname: typeof meta.surname === "string" ? meta.surname : "",
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. Profile: loads the saved name and role once we know who is signed in
  const userId = basic?.userId;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("profiles")
          .select("first_name, surname, role")
          .eq("id", userId)
          .maybeSingle();
        if (cancelled || !data) return;
        setProfile({
          userId,
          firstName: data.first_name,
          surname: data.surname,
          role: data.role === "admin" ? "admin" : "customer",
        });
      } catch {
        // Keep showing the name from sign-up
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (basic === undefined) return { status: "loading" };
  if (basic === null) return { status: "signedOut" };

  const fresh = profile && profile.userId === basic.userId ? profile : null;
  return {
    status: "signedIn",
    userId: basic.userId,
    email: basic.email,
    firstName: fresh?.firstName ?? basic.firstName,
    surname: fresh?.surname ?? basic.surname,
    role: fresh?.role ?? "customer",
  };
}