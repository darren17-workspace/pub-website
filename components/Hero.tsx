import OutlineButton from "./OutlineButton";

export default function Hero() {
  return (
    <section className="hero-bg grain flex min-h-[85vh] items-center justify-center px-6 text-center">
      <div className="hero-grass" aria-hidden="true" />

      <div className="relative z-10 max-w-4xl pb-24">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-bark">
          Kwa Bobo Mzansi Lifestyle
        </p>
        <h1 className="font-serif text-5xl font-extrabold uppercase leading-none text-forest md:text-7xl">
          Good Drinks
        </h1>
        <p className="font-script -mt-2 text-5xl text-bark md:text-7xl">
          Good Vibes
        </p>
        <p className="mx-auto mt-6 max-w-xl text-bark/90">
          Browse our full drinks list and see what is happening next.
        </p>
        <div className="mt-8">
          <OutlineButton href="/events" variant="dark">
            See upcoming events
          </OutlineButton>
        </div>
      </div>
    </section>
  );
}