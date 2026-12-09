import Link from "next/link";

export default function SpecialsTile({ count }: { count: number }) {
  return (
    <Link
      href="/drinks/specials"
      className="group flex flex-1 flex-col rounded-2xl border border-gold bg-ink p-7 shadow-sm transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:bg-slate-glass hover:shadow-[0_14px_30px_-12px_rgba(0,0,0,0.55)] focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span className="text-xs font-semibold tracking-[0.3em] text-gold uppercase">
        {count} {count === 1 ? "deal" : "deals"}
      </span>
      <h3 className="mt-3 font-serif text-3xl font-bold text-gold">Specials</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/70">
        Limited-time prices on selected bottles.
      </p>

      <div className="mt-auto flex items-center justify-between border-t border-gold/40 pt-4 text-sm">
        <span className="text-white/70">Save on selected drinks</span>
        <span
          aria-hidden="true"
          className="font-semibold text-gold-soft transition duration-300 group-hover:translate-x-1"
        >
          View deals →
        </span>
      </div>
    </Link>
  );
}