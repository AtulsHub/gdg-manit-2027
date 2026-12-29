import type { EventConfig } from "@/config/schema";
import {
  FindYourWayActions,
  GOOGLE_MAPS_DIRECTIONS_URL,
} from "@/components/venue/FindYourWayActions";

const DEFAULT_COORDINATES = {
  lat: 23.216644,
  lng: 77.40933,
};

/**
 * Merged Venue & Organiser section.
 */
export function VenueContactSection({ event }: { event: EventConfig }) {
  const socials = [
    event.contact.socials.instagram
      ? { label: "Instagram", href: event.contact.socials.instagram }
      : null,
    event.contact.socials.linkedin
      ? { label: "LinkedIn", href: event.contact.socials.linkedin }
      : null,
    event.contact.socials.discord
      ? { label: "Discord", href: event.contact.socials.discord }
      : null,
    event.contact.socials.whatsapp
      ? { label: "WhatsApp", href: event.contact.socials.whatsapp }
      : null,
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  const venueName = event.venue.name ?? "LRC Building, MANIT Bhopal";
  const venueAddress =
    event.venue.address ??
    "Energy Center Road, Maulana Azad National Institute of Technology, Bhopal, Madhya Pradesh 462003";
  const directionsUrl = event.venue.mapUrl ?? GOOGLE_MAPS_DIRECTIONS_URL;
  const coordinates = event.venue.coordinates ?? DEFAULT_COORDINATES;

  return (
    <section
      id="contact"
      className="border-t border-[#111210]/15 bg-[#ECE7DC] py-16 text-[#111210] lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#00A859]">
          06 — Venue &amp; Organiser
        </p>

        <div className="mt-5 grid gap-8 border-t border-[#111210]/15 pt-8 md:grid-cols-2 md:gap-12">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {venueName}
            </h2>
            <p className="mt-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E6392E]">
              Subject to approval
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#262924]">
              {venueAddress}
            </p>
            <p className="mt-2 font-mono text-xs font-semibold text-[#3A3D36]">
              16 January 2027 · 12:00 PM to 4:00 PM IST
            </p>
            <p className="mt-1.5 text-sm text-[#3A3D36]">
              Hall not yet announced.
            </p>

            <FindYourWayActions
              venueName={venueName}
              venueAddress={venueAddress}
              dateTimeLabel="16 January 2027, 12:00 PM to 4:00 PM IST"
              directionsUrl={directionsUrl}
              coordinates={coordinates}
            />
          </div>

          <div className="md:border-l md:border-[#111210]/15 md:pl-12">
            <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {event.communityName}
            </h3>
            <div className="mt-3 flex flex-wrap gap-6 text-sm">
              {event.contact.email ? (
                <a
                  href={`mailto:${event.contact.email}`}
                  className="link-sweep font-semibold text-[#111210]"
                >
                  {event.contact.email}
                </a>
              ) : (
                <span className="text-[#262924]">
                  Official contact details are coming soon.
                </span>
              )}
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-sweep font-semibold text-[#1A4BFF]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
