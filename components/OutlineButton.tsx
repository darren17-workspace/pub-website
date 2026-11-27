import Link from "next/link";

export default function OutlineButton({
  href,
  children,
  variant = "light",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "light" | "dark";
}) {
  const styles =
    variant === "dark"
      ? "border-forest text-forest hover:bg-forest hover:text-cream"
      : "border-gold text-white hover:bg-gold hover:text-forest";

  return (
    <Link
      href={href}
      className={`inline-block border-2 px-6 py-2.5 text-sm font-semibold uppercase tracking-wide transition ${styles}`}
    >
      {children}
    </Link>
  );
}