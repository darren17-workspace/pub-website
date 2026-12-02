import Link from "next/link";

const ITEMS = [
  { href: "/events", title: "Events", text: "Live sets, themed nights and special occasions. See what's coming." },
  { href: "/drinks", title: "Drinks", text: "Beers, spirits, ciders and more. Browse the full catalogue." },
  { href: "/events", title: "The Vibe", text: "Outdoor lounge, string lights, DJ booth and plush seating." },
];

export default function Highlights() {
  return (
    <section id="highlights" className="bg-ink px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-xs font-medium uppercase tracking-[0.4em] text-gold">
          Your night starts here
        </p>
        <h2 className="mt-4 text-center font-display text-3xl font-semibold sm:text-5xl">
          Everything you need before you come through
        </h2>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 md:grid-cols-3">
          {ITEMS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group bg-ink p-10 transition hover:bg-royal/20"
            >
              <h3 className="font-display text-2xl text-white transition group-hover:text-gold">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{item.text}</p>
              <span className="mt-6 inline-block text-sm text-gold">Explore →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}