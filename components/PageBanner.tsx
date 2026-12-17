import type { ReactNode } from "react";

export default function PageBanner({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink px-6 py-10 text-center sm:py-14">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(212,162,76,0.18),transparent_60%)]" />
      {children}
      <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">{title}</h1>
      <div className="mx-auto mt-4 h-px w-20 bg-gold" />
      {subtitle && <p className="mx-auto mt-4 max-w-xl text-white/75">{subtitle}</p>}
    </section>
  );
}