"use client";

import { useEffect, useState } from "react";
import { computeCountdownState, type CountdownState } from "@/lib/date";
import type { EventConfig } from "@/config/schema";

function pad2(v: number): string {
  return String(v).padStart(2, "0");
}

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
        if (timer === null) timer = window.setInterval(tick, 1000);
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
      className="overflow-hidden bg-[#111210] text-[#F6F3EC]"
    >
      {/* Kinetic Marquee Ticker */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-b border-[#F6F3EC]/15 py-3.5"
      >
        <div className="animate-poster-marquee flex w-max items-center gap-10 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.2em]">
          {[0, 1].map((d) => (
            <div key={d} className="flex items-center gap-10">
              <span>PLAN</span>
              <span className="text-[#FFD000]">✦</span>
              <span>REASON</span>
              <span className="text-[#1A4BFF]">✦</span>
              <span>USE TOOLS</span>
              <span className="text-[#00A859]">✦</span>
              <span>CHECK</span>
              <span className="text-[#E6392E]">✦</span>
              <span>ADAPT</span>
              <span className="text-[#FFD000]">✦</span>
              <span>AUTOMATE</span>
              <span className="text-[#1A4BFF]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* Numeral Strip */}
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end lg:px-10 lg:py-16">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FFD000]">
            Countdown · IST
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {state?.kind === "upcoming"
              ? "Starts in"
              : state?.kind === "live"
                ? "Happening right now."
                : state?.kind === "completed"
                  ? "Thank you for joining us."
                  : "Starts in"}
          </h2>
        </div>

        {state === null ? (
          <div data-countdown-status="loading" className="flex items-baseline gap-6 sm:gap-10">
            {["Days", "Hrs", "Min", "Sec"].map((u) => (
              <div key={u}>
                <span className="block font-display text-5xl font-bold tabular-nums text-white/30 sm:text-7xl">
                  --
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-white/80">
                  {u}
                </span>
              </div>
            ))}
          </div>
        ) : state.kind === "no_date" ? (
          <p data-countdown-status="no_date" className="font-display text-3xl font-bold text-[#FFD000]">
            Date Coming Soon
          </p>
        ) : state.kind === "live" ? (
          <p data-countdown-status="live" className="font-display text-3xl font-bold text-[#00A859]">
            Live Now
          </p>
        ) : state.kind === "completed" ? (
          <p data-countdown-status="completed" className="font-display text-3xl font-bold text-white/85">
            Completed
          </p>
        ) : (
          <div
            data-countdown-status="upcoming"
            role="timer"
            aria-live="off"
            className="flex flex-wrap items-baseline gap-6 sm:gap-10"
          >
            {[
              { label: "Days", value: pad2(state.days), accent: "text-[#FFD000]" },
              { label: "Hrs", value: pad2(state.hours), accent: "text-[#F6F3EC]" },
              { label: "Min", value: pad2(state.minutes), accent: "text-[#F6F3EC]" },
              { label: "Sec", value: pad2(state.seconds), accent: "text-[#00A859]" },
            ].map((item) => (
              <div key={item.label}>
                <span className={`block font-display text-5xl leading-none font-bold tabular-nums sm:text-7xl ${item.accent}`}>
                  {item.value}
                </span>
                <span className="mt-2 block font-mono text-xs uppercase tracking-[0.16em] text-white/80">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
