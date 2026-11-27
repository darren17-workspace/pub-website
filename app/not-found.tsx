import Link from "next/link";
import OutlineButton from "@/components/OutlineButton";

export default function NotFound() {
  return (
    <section className="bg-cream px-6 py-24 text-center">
      <h1 className="font-serif text-4xl font-extrabold text-forest md:text-5xl">
        Page not found
      </h1>
      <p className="mx-auto mt-4 max-w-md text-bark">
        That page or event doesn&apos;t exist, or it may have passed.
      </p>
      <div className="mt-8">
        <OutlineButton href="/events" variant="dark">
          See upcoming events
        </OutlineButton>
      </div>
      <Link href="/" className="mt-6 inline-block text-sm text-forest underline">
        Back to home
      </Link>
    </section>
  );
}