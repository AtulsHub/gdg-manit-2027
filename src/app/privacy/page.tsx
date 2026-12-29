import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { eventConfig } from "@/config";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: `Privacy information for ${eventConfig.title} hosted by ${eventConfig.communityName}.`,
};

const PRIVACY_SECTIONS = [
  {
    number: "01",
    accent: "text-[#00A859]",
    title: "Minimal data by default",
    body: "This website is an informational event page for GENX 2027. We do not require accounts, store attendee profiles, or run third-party advertising trackers or behavioral analytics.",
  },
  {
    number: "02",
    accent: "text-[#1A4BFF]",
    title: "Map, location & address search (The Agent Run)",
    body: "Your browser's location permission is requested only when you tap \"My location\". Coordinates or any starting address you type are sent only to calculate a walking route preview (via OpenRouteService / OpenStreetMap Nominatim) and are never saved on our servers or tied to your identity. Map tiles are loaded from OpenFreeMap, and tapping \"Open live directions in Google Maps\" takes you to Google Maps under Google's own privacy policy.",
  },
  {
    number: "03",
    accent: "text-[#111210]",
    title: "Calendar downloads & external links",
    body: "Clicking \"Download .ics\" generates a calendar file right inside your browser with no server tracking. Clicking \"Google Calendar\" opens Google Calendar directly with the public event date, time, and venue.",
  },
  {
    number: "04",
    accent: "text-[#E6392E]",
    title: "Event registration",
    body: "This site does not collect registration forms or store attendee contact information. Once registration opens, external links will direct you to the official registration platform, which operates under its own privacy policy and terms.",
  },
  {
    number: "05",
    accent: "text-[#1A4BFF]",
    title: "Cookies & browser storage",
    body: "Public visitors are not given tracking cookies. Only the protected admin CMS uses a strictly necessary HTTP-only session cookie for authorized organizers.",
  },
  {
    number: "06",
    accent: "text-[#00A859]",
    title: "Speakers, photos & removal requests",
    body: "Speaker details, portraits, and event photographs are published only with consent. If you would like any published content corrected or removed, please reach out to the organizers through the official contact details once posted on the Venue & Organiser section.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F6F3EC] text-[#111210]">
      <header className="border-b border-[#111210]/15 bg-[#F6F3EC]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111210] transition hover:text-[#1A4BFF]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to {eventConfig.title}
          </Link>
          <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#262924]">
            <span className="h-2 w-2 rounded-full bg-[#1A4BFF]" aria-hidden="true" />
            {eventConfig.communityName}
          </span>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#1A4BFF]">
          Data &amp; Privacy
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">
          Privacy Notice
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#262924] sm:text-lg">
          This notice explains how the {eventConfig.title} website hosted by{" "}
          {eventConfig.communityName} handles information when you browse the site, add
          the event to your calendar, or preview a route to the venue.
        </p>

        <div className="mt-10 border-t-2 border-[#111210] pt-6">
          {PRIVACY_SECTIONS.map((section) => (
            <section
              key={section.number}
              className="grid gap-3 border-b border-[#111210]/15 py-8 sm:grid-cols-12 sm:gap-8"
            >
              <div className="sm:col-span-4">
                <p
                  className={`font-mono text-xs font-bold uppercase tracking-[0.18em] ${section.accent}`}
                >
                  {section.number}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold leading-snug text-[#111210]">
                  {section.title}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#262924] sm:col-span-8 sm:text-base">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 border-2 border-[#111210] bg-[#ECE7DC] p-6">
          <h2 className="font-display text-xl font-bold text-[#111210]">
            Questions or updates
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#262924] sm:text-base">
            If we add new features or analytics in the future, we will update this page
            so it always reflects how the site works. You can return to the{" "}
            <Link
              href="/#contact"
              className="font-bold text-[#1A4BFF] underline underline-offset-4 hover:text-[#111210]"
            >
              Venue &amp; Organiser
            </Link>{" "}
            section for official organizer details.
          </p>
        </div>

        <footer className="mt-14 border-t border-[#111210]/15 pt-6 font-mono text-xs text-[#3A3D36]">
          <p>{eventConfig.legal.disclaimer}</p>
        </footer>
      </main>
    </div>
  );
}
