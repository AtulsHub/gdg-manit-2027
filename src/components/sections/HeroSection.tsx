"use client";

import { ArrowDownRight, ArrowUpRight, CalendarPlus, Download, MapPin } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { buildGoogleCalendarUrl, buildIcsContent, formatDateRangeIST } from "@/lib/date";
import { getDerivedRegistration } from "@/lib/registration";
import { AgentOrbCanvas } from "./AgentOrbCanvas";

/**
 * Full-viewport editorial hero with seamless atmospheric 3D neural orb visual.
 * Updated with GENX 2027 Agentic AI workshop copy, hero-only registration,
 * Google Calendar + .ics download, and clickable venue jump links.
 */
export function HeroSection({ event }: { event: EventConfig }) {
  const formattedDate = formatDateRangeIST(event.startDate, event.endDate);
  const reg = getDerivedRegistration(event);
  const venueLabel = event.venue.name ?? "LRC Building, MANIT Bhopal";
  const calendarLocation = [event.venue.name, event.venue.address, event.venue.city]
    .filter(Boolean)
    .join(", ");
  const calendarTitle = `${event.title} — ${event.communityName}`;

  const googleCalendarUrl = event.startDate
    ? buildGoogleCalendarUrl({
        title: calendarTitle,
        description: event.description,
        startDate: event.startDate,
        endDate: event.endDate,
        location: calendarLocation,
      })
    : null;

  const handleDownloadIcs = () => {
    if (!event.startDate) return;
    const ics = buildIcsContent({
      title: calendarTitle,
      description: event.description,
      startDate: event.startDate,
      endDate: event.endDate,
      location: calendarLocation,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "genx-2027.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100dvh] items-center overflow-hidden pt-20 pb-14 lg:pt-24 lg:pb-16"
    >
      {/* Organic atmospheric light fields */}
      <div
        aria-hidden="true"
        className="animate-light-breathe pointer-events-none absolute top-[-18%] right-[-8%] h-[78vh] w-[78vw] max-w-[960px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.22),rgba(139,92,246,0.14)_40%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-16%] left-[-12%] h-[55vh] w-[55vw] max-w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.1),transparent_68%)] blur-3xl"
      />

      {/* Seamless AI orb occupying the right / background space */}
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
          {/* Announcement line */}
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em] text-[var(--color-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" aria-hidden="true" />
            <span className="text-slate-200">{event.badgeText}</span>
            <span className="text-slate-600">/</span>
            <span>{event.communityName}</span>
          </div>

          <h1 className="mt-7 font-display text-[clamp(2.75rem,6.8vw,5.75rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-[var(--color-text-primary)]">
            <span className="block">{event.title}</span>
            <span className="mt-1 block">
              <span className="text-focal-ai">AGENTIC AI</span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--color-text-secondary)] sm:text-xl">
            {event.description}
          </p>

          {/* Hero-only registration status + calendar links */}
          <div className="mt-10 flex flex-col items-start gap-4">
            <div className="flex flex-wrap items-center gap-7">
              {reg.canRegister && reg.href ? (
                <a
                  href={reg.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-registration-status="open"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cyan-300 px-7 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
                >
                  Register Now <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <p
                  data-registration-status={reg.effectiveStatus}
                  className="font-display text-lg font-semibold text-slate-100"
                >
                  Registration opens soon
                </p>
              )}

              <a
                href="#journey"
                className="link-underline min-h-11 text-sm font-medium tracking-wide text-slate-200 hover:text-white"
              >
                <span>Explore Workshop</span>
                <ArrowDownRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              </a>
            </div>

            {googleCalendarUrl ? (
              <div className="flex flex-wrap items-center gap-5">
                <a
                  href={googleCalendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 font-mono text-xs font-medium text-cyan-300 underline underline-offset-4 transition hover:text-cyan-200"
                >
                  <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Google Calendar
                </a>
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-mono text-xs font-medium text-slate-300 underline underline-offset-4 transition hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download .ics
                </button>
              </div>
            ) : null}
          </div>

          {/* Integrated quiet event metadata strip */}
          <dl className="mt-14 grid max-w-2xl grid-cols-2 gap-6 border-t border-[var(--color-rule)] pt-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                Organiser
              </dt>
              <dd className="mt-1.5 font-medium text-slate-100">
                {event.communityName}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                Date (IST)
              </dt>
              <dd className="mt-1.5 font-medium text-slate-100">
                {formattedDate ?? "16 Jan 2027, 12–4 PM"}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                Venue
              </dt>
              <dd className="mt-1.5 font-medium text-slate-100">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1 underline decoration-cyan-400/60 underline-offset-4 transition hover:text-cyan-300"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span>{venueLabel}</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
