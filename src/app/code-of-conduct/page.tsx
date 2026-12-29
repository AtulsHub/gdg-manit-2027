import type { Metadata } from "next";
import Link from "next/link";
import { eventConfig } from "@/config";

export const metadata: Metadata = {
  title: "Code of Conduct",
  description: `Community guidelines and Code of Conduct for ${eventConfig.title} hosted by ${eventConfig.communityName}.`,
};

export default function CodeOfConductPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-24">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
      >
        ← Back to {eventConfig.title}
      </Link>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-300/90">
        Community Guidelines
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-slate-50">
        Code of Conduct
      </h1>
      <p className="mt-4 leading-relaxed text-slate-300">
        {eventConfig.communityName} is committed to creating a safe, inclusive, and
        energizing workshop where everyone can learn about AI agents without fear of
        harassment or intimidation.
      </p>

      <div className="mt-10 space-y-8 text-slate-300">
        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Expected Behavior
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            <li>
              Treat fellow attendees, speakers, mentors, volunteers, and campus staff with
              kindness and respect — regardless of experience level, branch, or background.
            </li>
            <li>
              Be constructive when asking questions, debugging code, or reacting to live
              demos.
            </li>
            <li>
              Respect privacy — ask before photographing or recording individuals, and
              never share private details without consent.
            </li>
            <li>
              Follow MANIT Bhopal campus rules, keep the venue clean, and look out for the
              equipment around you.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Unacceptable Behavior
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            <li>
              Harassment, discrimination, slurs, or unwelcome comments related to personal
              identity or background.
            </li>
            <li>
              Intimidation, stalking, sustained disruption of talks or demos, or aggressive
              behavior toward any participant.
            </li>
            <li>
              Unauthorized photography or recording after someone has asked not to be
              recorded.
            </li>
            <li>
              Publishing private attendee information or spam in any workshop or community
              channel.
            </li>
            <li>
              Misusing workshop resources, APIs, or demo environments to harass or harm
              others.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Scope &amp; Enforcement
          </h2>
          <p className="mt-2 leading-relaxed">
            This Code of Conduct applies to all workshop sessions, live demos, Q&amp;A,
            campus venues, and official {eventConfig.communityName} online channels.
            Organizers may issue a warning or ask a participant to leave the event to keep
            the community safe.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Reporting an Issue
          </h2>
          <p className="mt-2 leading-relaxed">
            If you experience or witness unacceptable behavior, please speak directly to
            an organizer or volunteer at the venue. All reports are handled discreetly.
            Official contact details will also be posted in the{" "}
            <Link href="/#contact" className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200">
              Venue &amp; Organiser
            </Link>{" "}
            section once published.
          </p>
        </section>
      </div>
    </main>
  );
}
