import type { Metadata } from "next";
import Link from "next/link";
import { eventConfig } from "@/config";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: `Privacy information for ${eventConfig.title} hosted by ${eventConfig.communityName}.`,
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-24">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
      >
        ← Back to {eventConfig.title}
      </Link>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-300/90">
        Data &amp; Privacy
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-slate-50">
        Privacy Notice
      </h1>
      <p className="mt-4 leading-relaxed text-slate-300">
        This notice explains how the {eventConfig.title} website hosted by{" "}
        {eventConfig.communityName} handles information when you browse the site, add the
        event to your calendar, or preview a route to the venue.
      </p>

      <div className="mt-10 space-y-8 text-slate-300">
        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Minimal Data by Default
          </h2>
          <p className="mt-2 leading-relaxed">
            This website is an informational event page for {eventConfig.title}. We do not
            require accounts, store attendee profiles, or run third-party advertising
            trackers or behavioral analytics.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Map, Location &amp; Address Search (The Agent Run)
          </h2>
          <p className="mt-2 leading-relaxed">
            Your browser&apos;s location permission is requested only when you tap &ldquo;My
            location&rdquo;. Coordinates or any starting address you type are sent only to
            calculate a walking route preview (via OpenRouteService / OpenStreetMap
            Nominatim) and are never saved on our servers. Map tiles load from
            OpenFreeMap, and live directions open in Google Maps under Google&apos;s own
            privacy policy.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Calendar Downloads &amp; External Links
          </h2>
          <p className="mt-2 leading-relaxed">
            Clicking &ldquo;Download .ics&rdquo; generates a calendar file right inside
            your browser with no server tracking. Clicking &ldquo;Google Calendar&rdquo;
            opens Google Calendar directly with the public event date, time, and venue.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Event Registration &amp; Cookies
          </h2>
          <p className="mt-2 leading-relaxed">
            This site does not collect registration forms or give public visitors tracking
            cookies. Only the protected admin CMS uses a strictly necessary HTTP-only
            session cookie for authorized organizers.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Speakers, Photos &amp; Removal Requests
          </h2>
          <p className="mt-2 leading-relaxed">
            Speaker details, portraits, and event photographs are published only with
            consent. To request removal or correction of any published content, reach out
            via the{" "}
            <Link href="/#contact" className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200">
              Venue &amp; Organiser
            </Link>{" "}
            section once official contact channels are announced.
          </p>
        </section>
      </div>
    </main>
  );
}
