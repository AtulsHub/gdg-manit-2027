import type { EventConfig } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  AgentRunActions,
  GOOGLE_MAPS_DIRECTIONS_URL,
} from "@/components/venue/AgentRunActions";

export function VenueContactSection({ event }: { event: EventConfig }) {
  const venueName = event.venue.name ?? "LRC Building, MANIT Bhopal";
  const venueAddress =
    event.venue.address ??
    "Energy Center Road, Maulana Azad National Institute of Technology, Bhopal, Madhya Pradesh 462003";
  const directionsUrl = event.venue.mapUrl ?? GOOGLE_MAPS_DIRECTIONS_URL;

  const socialLinks = [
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

  return (
    <section
      id="contact"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader eyebrow="Venue & Organiser" title="Where & How to Reach Us" />
        </Reveal>

        <div className="mt-14 grid gap-12 border-t border-[var(--color-rule)] pt-12 md:grid-cols-2 lg:gap-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-300/90">
              Location
            </p>
            <p className="mt-4 font-display text-2xl font-medium text-slate-50">
              {venueName}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {venueAddress}
            </p>
            <p className="mt-2 font-mono text-xs text-slate-300">
              16 January 2027 · 12:00 PM to 4:00 PM IST
            </p>
            <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
              Hall not yet announced.
            </p>

            <AgentRunActions directionsUrl={directionsUrl} />
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-300/90">
              Organiser
            </p>
            <p className="mt-4 font-display text-2xl font-medium text-slate-50">
              {event.communityName}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-6">
              {event.contact.email ? (
                <a
                  href={`mailto:${event.contact.email}`}
                  className="link-underline min-h-11 text-sm font-medium text-slate-100 hover:text-cyan-300"
                >
                  {event.contact.email}
                </a>
              ) : null}
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline min-h-11 text-sm text-[var(--color-text-secondary)] hover:text-white"
                >
                  {s.label}
                </a>
              ))}
            </div>
            {socialLinks.length === 0 && !event.contact.email ? (
              <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                Official contact details are coming soon.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
