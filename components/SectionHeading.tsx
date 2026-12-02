// components/SectionHeading.tsx
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <div className={center ? "text-center" : ""}>
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-3xl font-bold text-forest sm:text-5xl">{title}</h2>
      <div className={`mt-4 h-px w-20 bg-gold ${center ? "mx-auto" : ""}`} />
      {subtitle && <p className="mt-4 max-w-xl text-forest/70">{subtitle}</p>}
    </div>
  );
}