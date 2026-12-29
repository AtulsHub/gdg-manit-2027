import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { eventConfig } from "@/config";

export const metadata: Metadata = {
  title: "Code of Conduct",
  description: `Community guidelines and Code of Conduct for ${eventConfig.title} hosted by ${eventConfig.communityName}.`,
};

const EXPECTED_BEHAVIOR = [
  {
    title: "Be respectful and welcoming",
    detail:
      "Treat fellow attendees, speakers, mentors, volunteers, and campus staff with kindness and respect — regardless of experience level, branch, background, or identity.",
  },
  {
    title: "Keep feedback constructive",
    detail:
      "When asking questions, debugging code, or reacting to live demos, focus on helping others learn rather than criticizing or interrupting.",
  },
  {
    title: "Respect privacy and consent",
    detail:
      "Ask before photographing, recording, or posting pictures of individuals. Never share someone else's personal details without their permission.",
  },
  {
    title: "Take care of the campus space",
    detail:
      "Follow MANIT Bhopal campus rules, keep the venue clean, and look out for the equipment and seating around you.",
  },
];

const UNACCEPTABLE_BEHAVIOR = [
  "Harassment, discrimination, slurs, or unwelcome comments related to gender, race, religion, disability, age, or personal identity.",
  "Intimidation, stalking, sustained disruption of talks or demos, or aggressive behavior toward any participant.",
  "Unauthorized photography or recording after someone has asked not to be recorded.",
  "Publishing private attendee information or spam in any workshop or community channel.",
  "Misusing workshop resources, APIs, or demo environments to harass, impersonate, or harm others.",
];

export default function CodeOfConductPage() {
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
            <span className="h-2 w-2 rounded-full bg-[#E6392E]" aria-hidden="true" />
            {eventConfig.communityName}
          </span>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#00A859]">
          Community Guidelines
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">
          Code of Conduct
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#262924] sm:text-lg">
          {eventConfig.communityName} is committed to creating a safe, inclusive, and
          energizing workshop where everyone can learn about AI agents without fear of
          harassment or intimidation.
        </p>

        <div className="mt-10 border-t-2 border-[#111210] pt-10 space-y-12">
          {/* Expected behavior */}
          <section>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#1A4BFF]">
              01 — Expected Behavior
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              How we show up together
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {EXPECTED_BEHAVIOR.map((item) => (
                <div
                  key={item.title}
                  className="border-2 border-[#111210] bg-[#ECE7DC] p-5"
                >
                  <h3 className="font-display text-lg font-bold text-[#111210]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#262924]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Unacceptable behavior */}
          <section className="border-t border-[#111210]/15 pt-10">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#E6392E]">
              02 — Unacceptable Behavior
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              What is not tolerated
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#262924] sm:text-base">
              {UNACCEPTABLE_BEHAVIOR.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    className="mt-2 h-2 w-2 shrink-0 bg-[#E6392E]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Scope & Enforcement */}
          <section className="border-t border-[#111210]/15 pt-10">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#111210]">
              03 — Scope &amp; Enforcement
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Where these rules apply
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#262924] sm:text-base">
              This Code of Conduct applies to all workshop sessions, live demos, Q&amp;A,
              campus venues, and official {eventConfig.communityName} online channels.
              Anyone asked to stop unacceptable behavior is expected to comply immediately.
              Organizers may issue a warning or ask a participant to leave the event to
              keep the community safe.
            </p>
          </section>

          {/* Reporting */}
          <section className="border-2 border-[#111210] bg-[#FFD000] p-6 sm:p-8">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#111210]">
              04 — Reporting an Issue
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#111210]">
              Speak up anytime
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#111210] sm:text-base">
              If you experience or witness unacceptable behavior, please speak directly to
              an organizer or volunteer at the venue. All reports are handled discreetly
              and with care. Official community contact details will also be posted on the{" "}
              <Link
                href="/#contact"
                className="font-bold underline underline-offset-4 hover:text-[#1A4BFF]"
              >
                Venue &amp; Organiser
              </Link>{" "}
              section once published.
            </p>
          </section>
        </div>

        <footer className="mt-14 border-t border-[#111210]/15 pt-6 font-mono text-xs text-[#3A3D36]">
          <p>{eventConfig.legal.disclaimer}</p>
        </footer>
      </main>
    </div>
  );
}
