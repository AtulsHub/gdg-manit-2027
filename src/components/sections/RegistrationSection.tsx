import { ArrowUpRight } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { formatDateRangeIST, formatEventDateIST } from "@/lib/date";
import { Reveal } from "@/components/motion/Reveal";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import { RegisterButton } from "@/components/ui/RegisterButton";

/**
 * Full-bleed atmospheric CTA band — zero nested cards, strong typography and lighting.
 */
export function RegistrationSection({ event }: { event: EventConfig }) {
  const formattedDate = formatDateRangeIST(event.startDate, event.endDate);
  const formattedDeadline = formatEventDateIST(event.registrationDeadline);
  const hasPostEventLinks = Boolean(
    event.postEvent.slidesUrl ||
      event.postEvent.repoUrl ||
      event.postEvent.recordingUrl,
  );

  const facts = [
    formattedDate ? { label: "Date", value: formattedDate } : null,
    formattedDeadline ? { label: "Deadline", value: formattedDeadline } : null,
    event.seats !== null ? { label: "Capacity", value: `${event.seats} seats` } : null,
    event.fee ? { label: "Fee", value: event.fee } : null,
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <section
      id="register"
      className="relative overflow-hidden border-t border-[var(--color-rule)] py-28 sm:py-36"
    >
      <div
        aria-hidden="true"
        className="animate-light-breathe pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[960px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.22),rgba(139,92,246,0.14)_45%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
        <Reveal>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.28em] text-cyan-300/90">
            Registration
          </p>
          <h2 className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-[-0.035em] text-slate-50 sm:text-5xl lg:text-6xl">
            Ready to Build the Next Generation of{" "}
            <span className="text-focal-ai">AI?</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
            Join us to explore intelligent systems, experiment with AI agents,
            and discover how autonomous AI can transform the way we build
            software.
          </p>

          {facts.length > 0 ? (
            <dl className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-10 gap-y-4 border-y border-[var(--color-rule)] py-5 text-left">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-100">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-7 font-mono text-xs text-[var(--color-text-muted)]">
              Date, deadline, seats, and fee will appear here once confirmed.
            </p>
          )}

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <RegisterButton event={event} size="lg" showHelper />
            <AddToCalendarButton event={event} />
          </div>

          {hasPostEventLinks ? (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-7 border-t border-[var(--color-rule)] pt-8 text-sm">
              {event.postEvent.slidesUrl ? (
                <a
                  href={event.postEvent.slidesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline min-h-11 text-slate-200 hover:text-white"
                >
                  Slides <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}
              {event.postEvent.repoUrl ? (
                <a
                  href={event.postEvent.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline min-h-11 text-slate-200 hover:text-white"
                >
                  Repository <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}
              {event.postEvent.recordingUrl ? (
                <a
                  href={event.postEvent.recordingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline min-h-11 text-slate-200 hover:text-white"
                >
                  Recording <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
