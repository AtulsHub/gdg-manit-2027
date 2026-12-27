import { ArrowDownRight } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { formatDateRangeIST } from "@/lib/date";
import { RegisterButton } from "@/components/ui/RegisterButton";
import { AgentOrbCanvas } from "./AgentOrbCanvas";

/**
 * Full-viewport editorial hero with seamless atmospheric 3D neural orb visual.
 * Deliberately free of dashboard cards, pill clusters, or boxed grids.
 */
export function HeroSection({ event }: { event: EventConfig }) {
  const formattedDate = formatDateRangeIST(event.startDate, event.endDate);
  const venueLabel = event.venue.name
    ? [event.venue.name, event.venue.city].filter(Boolean).join(", ")
    : "Venue TBA";

  return (
    <section
      id="top"
      className="relative flex min-h-[100dvh] items-center overflow-hidden pt-20 pb-14 lg:pt-24 lg:pb-16"
    >
      {/* Organic atmospheric light fields (no full-page grid) */}
      <div
        aria-hidden="true"
        className="animate-light-breathe pointer-events-none absolute top-[-18%] right-[-8%] h-[78vh] w-[78vw] max-w-[960px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.22),rgba(139,92,246,0.14)_40%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-16%] left-[-12%] h-[55vh] w-[55vw] max-w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.1),transparent_68%)] blur-3xl"
      />

      {/* Seamless, dominant AI orb occupying the right / background space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[46%] mx-auto h-[420px] w-[420px] -translate-y-1/2 opacity-55 sm:h-[520px] sm:w-[520px] sm:opacity-65 lg:inset-x-auto lg:top-1/2 lg:right-[-4%] lg:h-[760px] lg:w-[760px] lg:opacity-95 xl:right-[2%] xl:h-[820px] xl:w-[820px]"
      >
        <AgentOrbCanvas />
      </div>

      {/* Subtle readability gradient scrim behind left typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(2,4,10,0.92)_0%,rgba(2,4,10,0.72)_42%,rgba(2,4,10,0.12)_76%,rgba(2,4,10,0.25)_100%)] lg:bg-[linear-gradient(90deg,rgba(2,4,10,0.9)_0%,rgba(2,4,10,0.62)_38%,rgba(2,4,10,0)_68%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          {/* Announcement line — understated editorial eyebrow */}
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em] text-[var(--color-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" aria-hidden="true" />
            <span className="text-slate-200">{event.badgeText}</span>
            <span className="text-slate-600">/</span>
            <span>{event.collegeName ?? "Campus Edition"}</span>
          </div>

          {/* Expressive, balanced editorial headline */}
          <h1 className="mt-7 font-display text-[clamp(2.85rem,7.2vw,6.1rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-[var(--color-text-primary)]">
            <span className="block">BUILD THE FUTURE</span>
            <span className="mt-1 block">
              WITH <span className="text-focal-ai">AGENTIC AI</span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--color-text-secondary)] sm:text-xl">
            {event.subtitle}.{" "}
            <span className="text-[var(--color-text-muted)]">
              Learn how intelligent agents reason, plan, use tools, and execute
              real-world tasks through live demos and hands-on building.
            </span>
          </p>

          {/* Primary & secondary CTAs */}
          <div className="mt-10 flex flex-wrap items-center gap-7">
            <RegisterButton event={event} size="lg" />
            <a
              href="#journey"
              className="link-underline min-h-11 text-sm font-medium tracking-wide text-slate-200 hover:text-white"
            >
              <span>Explore Workshop</span>
              <ArrowDownRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            </a>
          </div>

          {/* Integrated quiet event metadata strip (hairline rule, zero pills) */}
          <dl className="mt-14 grid max-w-xl grid-cols-2 gap-6 border-t border-[var(--color-rule)] pt-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                Host
              </dt>
              <dd className="mt-1.5 font-medium text-slate-100">
                {event.collegeName ?? "College TBA"}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                Date (IST)
              </dt>
              <dd className="mt-1.5 font-medium text-slate-100">
                {formattedDate ?? "Coming Soon"}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                Venue
              </dt>
              <dd className="mt-1.5 font-medium text-slate-100">{venueLabel}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
