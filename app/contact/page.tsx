import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Visit Us",
  description: `Find ${site.name}: address, opening hours and how to reach us.`,
};

export default function ContactPage() {
  const address = `${site.streetAddress}, ${site.area}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.name}, ${address}`
  )}`;

  const phoneDigits = (site.phone ?? "").replace(/[^\d+]/g, "");
  const whatsappDigits = (site.whatsapp ?? "").replace(/\D/g, "");

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl text-forest">Visit Us</h1>
      <p className="mt-2 text-bark">
        Drinks and food are sold at the pub. Follow us for upcoming events.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section
          aria-labelledby="where-heading"
          className="rounded-xl border border-gold/40 bg-cream p-6"
        >
          <h2 id="where-heading" className="font-serif text-2xl text-forest">
            Where to find us
          </h2>
          <p className="mt-3 text-ink">{site.name}</p>
          <address className="mt-1 not-italic text-bark">{address}</address>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-cream transition hover:bg-leaf"
          >
            Open in Google Maps
          </a>
        </section>

        <section
          aria-labelledby="hours-heading"
          className="rounded-xl border border-gold/40 bg-cream p-6"
        >
          <h2 id="hours-heading" className="font-serif text-2xl text-forest">
            Opening hours
          </h2>
          {site.hours.length === 0 ? (
            <p className="mt-3 text-bark">
              Opening hours coming soon. Follow us on social media for updates.
            </p>
          ) : (
            <dl className="mt-3 space-y-1 text-bark">
              {site.hours.map((h) => (
                <div key={h.day} className="flex justify-between gap-4">
                  <dt className="font-semibold text-ink">{h.day}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>

      <section
        aria-labelledby="contact-heading"
        className="mt-6 rounded-xl border border-gold/40 bg-cream p-6"
      >
        <h2 id="contact-heading" className="font-serif text-2xl text-forest">
          Get in touch
        </h2>
        <ul className="mt-3 space-y-2 text-bark">
          {phoneDigits && (
            <li>
              Phone:{" "}
              <a href={`tel:${phoneDigits}`} className="font-semibold text-forest underline">
                {site.phone}
              </a>
            </li>
          )}
          {whatsappDigits && (
            <li>
              WhatsApp:{" "}
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-forest underline"
              >
                Chat with us
              </a>
            </li>
          )}
          <li>
            TikTok:{" "}
            <a
              href={site.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-forest underline"
            >
              @kwa.bobo
            </a>
          </li>
          <li>
            Facebook:{" "}
            <a
              href={site.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-forest underline"
            >
              Mzansi kwa Bobo's Pub
            </a>
          </li>
        </ul>
      </section>

      <p className="mt-6 text-sm text-bark">
        Please drink responsibly. 18+ only.
      </p>
    </main>
  );
}