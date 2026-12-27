import { ArrowUpRight } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function VenueContactSection({ event }: { event: EventConfig }) {
  const fullAddress = [event.venue.name, event.venue.address, event.venue.city]
    .filter(Boolean)
    .join(", ");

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
          <SectionHeader eyebrow="Venue & Contact" title="Where & How to Reach Us" />
        </Reveal>

        <div className="mt-14 grid gap-12 border-t border-[var(--color-rule)] pt-12 md:grid-cols-2 lg:gap-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-300/90">
              Location
            </p>
            <p className="mt-4 font-display text-2xl font-medium text-slate-50">
              {fullAddress || "Campus venue to be announced"}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {event.venue.accessibilityNotes ??
                "Accessibility details will be published along with the confirmed venue."}
            </p>
            {event.venue.mapUrl ? (
              <a
                href={event.venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline mt-6 min-h-11 text-sm font-medium text-cyan-300 hover:text-cyan-200"
              >
                Open in Maps <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : null}
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-300/90">
              Organizers & Channels
            </p>
            {event.contact.organisers.length > 0 ? (
              <ul className="mt-4 space-y-2 text-base text-slate-100">
                {event.contact.organisers.map((org) => (
                  <li key={org.name}>
                    <span className="font-medium">{org.name}</span>
                    {org.role ? (
                      <span className="text-[var(--color-text-muted)]">
                        {" "}
                        — {org.role}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 font-display text-2xl font-medium text-slate-50">
                Organizer contact TBA
              </p>
            )}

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
                Verified email, Instagram, LinkedIn, and Discord/WhatsApp links
                will be added once confirmed.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
