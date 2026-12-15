"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import NavLinks from "./NavLinks";
import CartLink from "./CartLink";
import AuthButton from "./AuthButton";
import ProfileDrawer from "./ProfileDrawer";
import { useAuth } from "@/lib/useAuth";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const auth = useAuth();

  // Panel is only ever open for a signed-in person
  const drawerOpen = profileOpen && auth.status === "signedIn";

  // The bar slides away when scrolling down and comes straight back when scrolling up.
  // It never hides while the mobile menu or the profile panel is open.
  const hide = hidden && !open && !drawerOpen;

  const openProfile = useCallback(() => {
    setOpen(false); // close the mobile menu first
    setProfileOpen(true);
  }, []);
  const closeProfile = useCallback(() => setProfileOpen(false), []);

  useEffect(() => {
    let last = window.scrollY;
    function onScroll() {
      const y = window.scrollY;
      if (y <= 10) setHidden(false);
      else if (y > last) setHidden(true);
      else if (y < last) setHidden(false);
      last = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 text-white ${hide ? "pointer-events-none" : ""}`}
      onFocusCapture={() => setHidden(false)}
    >
      <div
        className={`relative overflow-hidden border-b border-white/10 bg-ink transition-transform duration-200 motion-reduce:transition-none ${
          hide ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="font-serif text-2xl font-bold tracking-wide text-silver"
          >
            Mzansi Lifestyle
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            <NavLinks variant="desktop" />
          </nav>

          {/* Desktop: cart icon next to the sign-in / name button */}
          <div className="hidden items-center gap-4 md:flex">
            <CartLink />
            <AuthButton auth={auth} expanded={drawerOpen} onOpenProfile={openProfile} />
          </div>

          {/* Mobile: cart icon stays visible beside the menu button */}
          <div className="flex items-center gap-2 md:hidden">
            <CartLink />
            <button
              className="text-2xl"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? "\u2715" : "\u2630"}
            </button>
          </div>
        </div>

        {/* Mobile menu: slides open */}
        <div
          id="mobile-menu"
          inert={!open}
          className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none md:hidden ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <nav aria-label="Mobile" className="min-h-0 overflow-hidden px-6">
            <div className="flex flex-col gap-4 border-t border-white/10 py-4">
              <NavLinks variant="mobile" onNavigate={() => setOpen(false)} />
              <AuthButton auth={auth} expanded={drawerOpen} onOpenProfile={openProfile} />
            </div>
          </nav>
        </div>
      </div>

      {/* Outside the bar above, so its overflow and blur effects can't clip it */}
      {auth.status === "signedIn" && (
        <ProfileDrawer open={drawerOpen} user={auth} onClose={closeProfile} />
      )}
    </header>
  );
}