export default function EventPublishedPage() {
  return (
    <div className="rounded-3xl border border-gold bg-black px-6 py-16 text-center text-[#f5f5f5]">
      <h1 className="font-serif text-4xl">Your event is live</h1>
      <p className="mt-4 text-neutral-300">
        Customers can see it now. It moves to Past by itself after it ends.
      </p>
      <a href="/admin/events" className="mt-8 inline-block rounded-lg bg-gold px-8 py-3 font-semibold text-black">
        Back to events
      </a>
    </div>
  );
}