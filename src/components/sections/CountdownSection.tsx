"use client";

import { useEffect, useState } from "react";
import { computeCountdownState, type CountdownState } from "@/lib/date";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import type { EventConfig } from "@/config/schema";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Open editorial countdown band separated strictly by hairline rules (no boxed cards).
 */
export function CountdownSection({ event }: { event: EventConfig }) {
  const [state, setState] = useState<CountdownState | null>(() =>
    event.startDate ? null : { kind: "no_date" },
  );

  useEffect(() => {
    if (!event.startDate) {
      setState({ kind: "no_date" });
      return;
    }

    const tick = () => {
      setState(computeCountdownState(event.startDate, event.endDate, Date.now()));
    };

    tick();
    let timer: number | null = window.setInterval(tick, 1000);

    const onVisibility = () => {
      if (document.hidden) {
        if (timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
      } else {
        tick();
        if (timer === null) {
          timer = window.setInterval(tick, 1000);
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [event.startDate, event.endDate]);

  return (
    <section
      aria-label="Workshop countdown"
      className="border-y border-[var(--color-rule)] bg-[#040712]/70 py-10 sm:py-12"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center lg:px-10">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-cyan-300/90">
            Countdown / IST
          </p>
          <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
            {state?.kind === "upcoming"
              ? "Time until the workshop begins."
              : state?.kind === "live"
                ? "The workshop is currently live."
                : state?.kind === "completed"
                  ? "Thank you for joining this edition."
                  : "Official date and timings will be published soon."}
          </p>
        </div>

        {state === null ? (
          <div
            data-countdown-status="loading"
            className="flex items-baseline gap-6 sm:gap-10"
            aria-label="Calculating countdown"
          >
            {["Days", "Hours", "Min", "Sec"].map((unit) => (
              <div key={unit} className="text-left">
                <span className="block font-display text-4xl font-light tabular-nums text-slate-600 sm:text-5xl">
                  --
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  {unit}
                </span>
              </div>
            ))}
          </div>
        ) : state.kind === "no_date" ? (
          <p
            data-countdown-status="no_date"
            className="font-display text-2xl font-medium tracking-tight text-slate-100 sm:text-3xl"
          >
            Event Date Coming Soon
          </p>
        ) : state.kind === "live" ? (
          <p
            data-countdown-status="live"
            className="inline-flex items-center gap-3 font-display text-2xl font-medium text-emerald-300 sm:text-3xl"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            Happening now
          </p>
        ) : state.kind === "completed" ? (
          <p
            data-countdown-status="completed"
            className="font-display text-2xl font-medium text-slate-200 sm:text-3xl"
          >
            Event completed
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-8">
            <div
              data-countdown-status="upcoming"
              role="timer"
              aria-live="off"
              className="flex items-baseline gap-6 sm:gap-10"
            >
              {[
                { label: "Days", value: pad2(state.days) },
                { label: "Hours", value: pad2(state.hours) },
                { label: "Min", value: pad2(state.minutes) },
                { label: "Sec", value: pad2(state.seconds) },
              ].map((item) => (
                <div key={item.label}>
                  <span className="block font-display text-4xl font-semibold tabular-nums text-white sm:text-5xl">
                    {item.value}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
            <AddToCalendarButton event={event} />
          </div>
        )}
      </div>
    </section>
  );
}
