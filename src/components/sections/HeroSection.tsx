"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarPlus,
  ChevronDown,
  Clock,
  Download,
  MapPin,
} from "lucide-react";
import type { EventConfig } from "@/config/schema";
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  computeCountdownState,
  formatDateRangeIST,
  type CountdownState,
} from "@/lib/date";
import { getDerivedRegistration } from "@/lib/registration";

function getCircleDateLabel(iso: string | null): string {
  if (!iso) return "TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  })
    .format(d)
    .toUpperCase();
}

export function HeroSection({ event }: { event: EventConfig }) {
  const reduced = useReducedMotion();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [coinFlipped, setCoinFlipped] = useState(false);
  const [countdown, setCountdown] = useState<CountdownState | null>(null);
  const calendarMenuRef = useRef<HTMLDivElement>(null);

  // Live countdown tick for the back of the Hero coin badge
  useEffect(() => {
    if (!event.startDate) {
      setCountdown({ kind: "no_date" });
      return;
    }
    const tick = () => {
      setCountdown(computeCountdownState(event.startDate, event.endDate, Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [event.startDate, event.endDate]);

  // Smooth coin flip between "16 JAN / Agent Mode" and live countdown
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setCoinFlipped((prev) => !prev);
    }, 3800);
    return () => window.clearInterval(id);
  }, [reduced]);

  useEffect(() => {
    if (!calendarOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!calendarMenuRef.current?.contains(event.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCalendarOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [calendarOpen]);

  const formattedRange = formatDateRangeIST(event.startDate, event.endDate);
  const shortDate = getCircleDateLabel(event.startDate);
  const reg = getDerivedRegistration(event);
  const venueLabel = event.venue.name ?? "MANIT Bhopal";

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
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#F6F3EC] pt-16 text-[#111210]"
    >
      {/* Top micro metadata bar */}
      <div className="border-b border-[#111210]/15">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#262924] sm:px-8 lg:px-10">
          <span className="inline-flex items-center gap-2 font-bold text-[#111210]">
            <span className="h-2 w-2 rounded-full bg-[#E6392E]" aria-hidden="true" />
            {event.communityName}
          </span>
          <span>{formattedRange ?? "Date to be announced"}</span>
          <a
            href="#contact"
            className="hidden items-center gap-1 font-semibold text-[#111210] underline decoration-[#1A4BFF]/60 underline-offset-4 transition hover:text-[#1A4BFF] sm:inline-flex"
          >
            <MapPin className="h-3.5 w-3.5 text-[#E6392E]" aria-hidden="true" />
            {venueLabel}
          </a>
        </div>
      </div>

      {/* Main Poster Lockup */}
      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-16">
        <div className="relative z-10 lg:col-span-8">
          <h1 className="font-display leading-[0.88] font-bold tracking-[-0.055em] text-[#111210]">
            <span className="block overflow-hidden">
              <motion.span
                initial={reduced ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="block text-[clamp(4rem,13vw,10rem)]"
              >
                {event.title}
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5"
          >
            <span className="inline-block -rotate-1 bg-[#FFD000] px-4 py-1.5 font-mono text-xs font-bold tracking-[0.12em] text-[#111210] uppercase sm:text-sm">
              {event.badgeText}
            </span>
          </motion.div>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 max-w-xl text-base leading-relaxed text-[#262924] sm:text-xl"
          >
            {event.description}
          </motion.p>

          {/* Hero-only registration status + Add to Calendar link */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-col items-start gap-3"
          >
            <div className="flex flex-wrap items-center gap-6">
              {reg.canRegister && reg.href ? (
                <a
                  href={reg.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-registration-status="open"
                  className="btn-reg-flash inline-flex min-h-13 items-center gap-2 border-2 border-[#111210] bg-[#FFD000] px-8 py-3.5 font-mono text-xs font-black uppercase tracking-[0.16em] text-[#111210] transition hover:-translate-y-0.5 hover:bg-[#1A4BFF] hover:text-white"
                >
                  <span className="h-2 w-2 animate-ping rounded-full bg-[#00A859]" aria-hidden="true" />
                  Register Now <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  data-registration-status={reg.effectiveStatus}
                  title="Unstop registration link will be connected here once open"
                  className="btn-reg-flash inline-flex min-h-13 cursor-not-allowed items-center gap-2.5 border-2 border-[#111210] bg-[#FFD000] px-7 py-3.5 font-mono text-xs font-black uppercase tracking-[0.15em] text-[#111210]"
                >
                  <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E6392E] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E6392E]" />
                  </span>
                  <Clock className="h-4 w-4 text-[#111210]" aria-hidden="true" />
                  Registration Coming Soon
                </button>
              )}

              <a
                href="#learn"
                className="link-sweep min-h-11 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#111210]"
              >
                See what you&apos;ll learn
                <ArrowDownRight className="h-4 w-4 text-[#E6392E]" />
              </a>
            </div>

            {googleCalendarUrl ? (
              <div ref={calendarMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setCalendarOpen((prev) => !prev)}
                  aria-expanded={calendarOpen}
                  aria-haspopup="menu"
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-[#111210] bg-[#F6F3EC] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111210] transition hover:bg-[#FFD000] hover:text-[#111210]"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#1A4BFF]" aria-hidden="true" />
                  <span>Add to Calendar</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${calendarOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {calendarOpen ? (
                  <div
                    role="menu"
                    aria-label="Add to Calendar options"
                    className="absolute left-0 top-full z-30 mt-1.5 min-w-[210px] border-2 border-[#111210] bg-[#F6F3EC] shadow-[4px_4px_0_0_#111210]"
                  >
                    <a
                      role="menuitem"
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setCalendarOpen(false)}
                      className="flex min-h-11 items-center gap-2.5 border-b border-[#111210]/15 px-4 py-2.5 font-mono text-xs font-semibold text-[#111210] transition hover:bg-[#FFD000] hover:text-[#111210]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#1A4BFF]" aria-hidden="true" />
                      <span>Google Calendar</span>
                      <ArrowUpRight className="ml-auto h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </a>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        handleDownloadIcs();
                        setCalendarOpen(false);
                      }}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left font-mono text-xs font-semibold text-[#111210] transition hover:bg-[#FFD000] hover:text-[#111210]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#00A859]" aria-hidden="true" />
                      <span>Download .ics file</span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        </div>

        {/* Right: Sculptural Kinetic Bauhaus Orbit Graphic */}
        <div className="relative flex items-center justify-center lg:col-span-4">
          <div className="relative aspect-square w-full max-w-[290px] sm:max-w-[350px]">
            <svg
              viewBox="0 0 360 360"
              fill="none"
              aria-hidden="true"
              className="animate-geo-spin absolute inset-0 h-full w-full"
            >
              <circle
                cx="180"
                cy="180"
                r="168"
                stroke="#111210"
                strokeWidth="1.5"
                strokeDasharray="8 10"
                className="hero-orbit-stroke"
              />
              <circle cx="180" cy="12" r="10" fill="#E6392E" />
              <circle cx="348" cy="180" r="8" fill="#1A4BFF" />
              <circle cx="180" cy="348" r="9" fill="#00A859" />
            </svg>

            <svg
              viewBox="0 0 360 360"
              fill="none"
              aria-hidden="true"
              className="animate-geo-spin-rev absolute inset-0 h-full w-full"
            >
              <rect
                x="78"
                y="78"
                width="204"
                height="204"
                stroke="#111210"
                strokeWidth="1.5"
                strokeOpacity="0.28"
                className="hero-orbit-rect"
              />
              <path d="M180 48 A132 132 0 0 1 312 180" stroke="#FFD000" strokeWidth="18" />
              <path d="M180 312 A132 132 0 0 1 48 180" stroke="#1A4BFF" strokeWidth="18" />
            </svg>

            <button
              type="button"
              onClick={() => setCoinFlipped((prev) => !prev)}
              aria-label={
                coinFlipped
                  ? "Show event date on badge"
                  : "Flip badge to show live countdown"
              }
              title="Tap to flip"
              className="hero-coin-stage absolute inset-0 m-auto h-[54%] w-[54%] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A4BFF]"
            >
              <span
                className={`hero-coin-inner block ${coinFlipped ? "is-flipped" : ""}`}
              >
                {/* Front face: 16 JAN / AGENT MODE */}
                <span className="hero-coin-face hero-orbit-core bg-[#111210] px-3 text-center text-[#F6F3EC]">
                  <span className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-[#FFD000]">
                    {shortDate}
                  </span>
                  <span className="mt-1.5 font-display text-lg leading-tight font-bold uppercase tracking-tight sm:text-xl">
                    Agent Mode
                  </span>
                </span>

                {/* Back face: live countdown */}
                <span className="hero-coin-face hero-coin-back border-2 border-[#111210] bg-[#1A4BFF] px-3 text-center text-[#F6F3EC]">
                  {countdown?.kind === "upcoming" ? (
                    <>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFD000]">
                        Starts in
                      </span>
                      <span className="mt-1 font-display text-3xl leading-none font-bold tabular-nums text-white sm:text-4xl">
                        {String(countdown.days).padStart(2, "0")}d
                      </span>
                      <span className="mt-1.5 font-mono text-[11px] font-semibold tabular-nums text-[#F6F3EC]/95 sm:text-xs">
                        {String(countdown.hours).padStart(2, "0")}:
                        {String(countdown.minutes).padStart(2, "0")}:
                        {String(countdown.seconds).padStart(2, "0")}
                      </span>
                    </>
                  ) : countdown?.kind === "live" ? (
                    <>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFD000]">
                        Now
                      </span>
                      <span className="mt-1 font-display text-xl font-bold uppercase text-white">
                        Live!
                      </span>
                    </>
                  ) : countdown?.kind === "completed" ? (
                    <span className="font-display text-base font-bold uppercase text-white">
                      Ended
                    </span>
                  ) : (
                    <span className="font-mono text-xs font-bold uppercase text-[#FFD000]">
                      {shortDate}
                    </span>
                  )}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom architectural index strip */}
      <dl className="border-t border-[#111210]/15 bg-[#ECE7DC]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-[#111210]/15 sm:grid-cols-4">
          <div className="px-5 py-4 sm:px-8">
            <dt className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#262924]">
              Organiser
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-[#111210]">
              {event.communityName}
            </dd>
          </div>
          <div className="px-5 py-4 sm:px-8">
            <dt className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#262924]">
              Date
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-[#111210]">
              Sat, 16 Jan 2027
            </dd>
          </div>
          <div className="border-t border-[#111210]/15 px-5 py-4 sm:border-t-0 sm:px-8">
            <dt className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#262924]">
              Time
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-[#111210]">
              12:00 PM – 4:00 PM IST
            </dd>
          </div>
          <div className="border-t border-[#111210]/15 px-5 py-4 sm:border-t-0 sm:px-8">
            <dt className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#262924]">
              Venue
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-[#111210]">
              <a
                href="#contact"
                className="inline-flex items-center gap-1 underline decoration-[#1A4BFF]/60 underline-offset-4 transition hover:text-[#1A4BFF]"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E6392E]" aria-hidden="true" />
                <span>{venueLabel}</span>
              </a>
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
