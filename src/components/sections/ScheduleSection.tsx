"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ScheduleItem } from "@/config/schema";
import { cn } from "@/lib/cn";

/**
 * Single vertical timeline: "The Agent Loop"
 * No tabs. Labelled "Tentative flow". Every time shows TBA until confirmed.
 */
export function ScheduleSection({ items }: { items: ScheduleItem[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <section
      id="schedule"
      className="border-b border-[#111210]/15 bg-[#ECE7DC] py-20 text-[#111210] lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#1A4BFF]">
                  03 — Schedule
                </p>
                <span className="border-2 border-[#111210] bg-[#FFD000] px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-[0.1em]">
                  Tentative flow
                </span>
              </div>
              <h2 className="mt-3 font-display text-4xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-5xl">
                The Agent Loop
              </h2>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#262924]">
                Saturday, 16 January 2027 · 12:00 PM to 4:00 PM IST. Individual
                session timings will be confirmed soon.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            {/* Mobile collapsible trigger */}
            <button
              type="button"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((p) => !p)}
              className="mb-4 flex min-h-12 w-full items-center justify-between border-2 border-[#111210] bg-[#F6F3EC] px-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111210] md:hidden"
            >
              <span>
                {mobileOpen
                  ? "Hide Schedule"
                  : `View ${items.length} Sessions`}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  mobileOpen && "rotate-180",
                )}
              />
            </button>

            <ol
              className={cn(
                "relative pl-8",
                !mobileOpen && "hidden md:block",
              )}
            >
              {/* Vertical connecting loop rail */}
              <span
                aria-hidden="true"
                className="absolute top-5 bottom-5 left-[11px] w-[2px] bg-[#111210]"
              />

              {items.map((item, idx) => (
                <li
                  key={item.id}
                  className="group relative border-b border-[#111210]/15 py-6 first:pt-2 last:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-7 left-[-29px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#111210] bg-[#FFD000] transition-colors group-hover:bg-[#1A4BFF]"
                  />
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#1A4BFF]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#111210]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#262924] sm:text-base">
                        {item.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#262924]">
                      TBA
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
