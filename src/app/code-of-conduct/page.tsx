import type { Metadata } from "next";
import Link from "next/link";
import { eventConfig } from "@/config";

export const metadata: Metadata = {
  title: "Code of Conduct",
  description: `Community guidelines and Code of Conduct for ${eventConfig.communityName}.`,
};

export default function CodeOfConductPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-24">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
      >
        ← Back to Workshop
      </Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-50">
        Code of Conduct
      </h1>
      <p className="mt-4 text-slate-300">
        {eventConfig.communityName} is dedicated to providing a welcoming, respectful, and
        harassment-free workshop experience for everyone.
      </p>

      <div className="mt-10 space-y-8 text-slate-300">
        <section>
          <h2 className="text-xl font-semibold text-slate-100">Expected Behavior</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            <li>Treat fellow attendees, speakers, mentors, and organizers with respect.</li>
            <li>Be constructive when asking questions, sharing code, or reviewing demos.</li>
            <li>Honor the workshop space and follow campus safety guidelines.</li>
            <li>Respect privacy — ask before photographing or recording individuals.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-slate-100">
            Unacceptable Behavior
          </h2>
          <p className="mt-2 leading-relaxed">
            Harassment, discrimination, intimidation, disruptive conduct, or unauthorized
            sharing of private attendee information will not be tolerated at any workshop
            session or community channel.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-slate-100">Reporting</h2>
          <p className="mt-2 leading-relaxed">
            If you experience or witness unacceptable behavior, please speak directly with
            an organizer at the venue or reach out through the official community contact
            email once published on the main workshop page.
          </p>
        </section>
      </div>
    </main>
  );
}
