"use client";

import Image from "next/image";
import { useRef } from "react";

const MAX_TILT = 8; // degrees. Raise for a stronger lean, lower for subtler.

const CSS = `
@keyframes adm-float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-10px) scale(1.025); }
}
.adm-float { animation: adm-float 7s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .adm-float { animation: none; }
}
`;

export default function AdminLogoPanel() {
  const panelRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  function handleMove(e: React.PointerEvent<HTMLElement>) {
    // Mouse only, and not for people who asked for less motion
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const panel = panelRef.current;
    const tilt = tiltRef.current;
    if (!panel || !tilt) return;

    const rect = panel.getBoundingClientRect();
    // -1 (left/top edge) to +1 (right/bottom edge)
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;

    tilt.style.transition = "transform 0.15s ease-out";
    tilt.style.transform = `rotateY(${x * MAX_TILT}deg) rotateX(${-y * MAX_TILT}deg)`;
  }

  function handleLeave() {
    const tilt = tiltRef.current;
    if (!tilt) return;
    // Ease back to flat when the mouse leaves the panel
    tilt.style.transition = "transform 0.6s ease-out";
    tilt.style.transform = "rotateY(0deg) rotateX(0deg)";
  }

  return (
    <section
      ref={panelRef}
      aria-hidden="true"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ perspective: "1000px" }}
      className="relative isolate h-44 overflow-hidden bg-black md:h-auto md:min-h-screen"
    >
      <style>{CSS}</style>

      {/* Outer layer: leans toward the mouse */}
      <div ref={tiltRef} className="absolute inset-0 will-change-transform">
        {/* Inner layer: floats up and down. Kept separate so the two motions don't clash */}
        <div className="adm-float absolute inset-0">
          <Image
            src="/admin-logo.png"
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain p-4 md:p-12"
          />
        </div>
      </div>
    </section>
  );
}