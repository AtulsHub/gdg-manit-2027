"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";

const DEMO_STEPS = [
  {
    num: "01",
    label: "Understand",
    color: "#1A4BFF",
    textOnColor: "#F6F3EC",
    quote: "What subjects and deadlines do you have?",
    note: "Clarifies the goal and constraints before starting.",
  },
  {
    num: "02",
    label: "Plan",
    color: "#FFD000",
    textOnColor: "#111210",
    quote: "I'll split the work across seven days.",
    note: "Breaks the week into manageable daily steps.",
  },
  {
    num: "03",
    label: "Act",
    color: "#00A859",
    textOnColor: "#F6F3EC",
    quote: "Adding study blocks to a calendar.",
    note: "Uses a tool to take action beyond just replying.",
  },
  {
    num: "04",
    label: "Check",
    color: "#E6392E",
    textOnColor: "#F6F3EC",
    quote: "Friday is overloaded. Moving one block.",
    note: "Evaluates the result and adapts automatically.",
  },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Creative visual "From Prompt to Action" demo with an animated 7-day
 * calendar board where a study block literally moves from Friday -> Saturday
 * on Step 04 ("Check"). Clearly labelled "Illustration".
 */
export function PromptToActionSection() {
  const reduced = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const current = DEMO_STEPS[stepIndex] ?? DEMO_STEPS[0]!;

  useEffect(() => {
    if (!autoPlay || reduced) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [autoPlay, reduced]);

  return (
    <section
      id="demo"
      className="border-b border-[#111210]/15 bg-[#ECE7DC] py-20 text-[#111210] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#1A4BFF]">
                01 — From Prompt to Action
              </p>
              <span className="border-2 border-[#111210] bg-[#FFD000] px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111210]">
                Illustration
              </span>
            </div>
            <h2 className="mt-3 font-display text-4xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-5xl">
              Give an agent a task. Watch what it does.
            </h2>
          </div>

          <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#262924]">
            Goal: &ldquo;Help me plan my study week.&rdquo;
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Step selector rail */}
          <div
            role="tablist"
            aria-label="Agent demo steps"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-4 lg:grid-cols-1"
          >
            {DEMO_STEPS.map((step, idx) => {
              const isActive = idx === stepIndex;
              return (
                <button
                  key={step.label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIndex(idx);
                  }}
                  style={
                    isActive
                      ? { backgroundColor: step.color, color: step.textOnColor }
                      : undefined
                  }
                  className={cn(
                    "flex min-h-14 items-center gap-3 border-2 border-[#111210] px-4 py-3 text-left transition",
                    isActive
                      ? "shadow-[4px_4px_0_0_#111210]"
                      : "bg-[#F6F3EC] text-[#111210] hover:bg-[#111210] hover:text-[#F6F3EC]",
                  )}
                >
                  <span className="font-mono text-xs font-bold opacity-85">
                    {step.num}
                  </span>
                  <span className="font-display text-lg font-bold">
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Agent Workspace Stage */}
          <div className="flex flex-col justify-between gap-7 border-2 border-[#111210] bg-[#111210] p-6 text-[#F6F3EC] sm:p-8 lg:col-span-8">
            {/* Active thought readout */}
            <div className="min-h-[124px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.label}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      style={{
                        backgroundColor: current.color,
                        color: current.textOnColor,
                      }}
                      className="inline-block px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.14em]"
                    >
                      {current.num} · {current.label}
                    </span>
                    <span className="font-mono text-xs text-white/75">
                      Static example — not a live AI
                    </span>
                  </div>
                  <p className="mt-4 font-display text-2xl leading-[1.15] font-bold tracking-tight text-white sm:text-3xl">
                    &ldquo;{current.quote}&rdquo;
                  </p>
                  <p className="mt-2 text-sm text-white/80">{current.note}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Visual 7-Day Interactive Board */}
            <div className="border border-white/15 bg-[#181A16] p-4 sm:p-5">
              {stepIndex === 0 ? (
                <div className="flex flex-wrap items-center gap-2.5 py-5">
                  <span className="font-mono text-xs text-white/70">
                    Extracting:
                  </span>
                  {["Subjects?", "Deadlines?", "Hours / day?"].map((tag, i) => (
                    <motion.span
                      key={tag}
                      initial={reduced ? false : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="border border-[#1A4BFF] bg-[#1A4BFF]/20 px-3 py-1.5 font-mono text-xs font-bold text-[#F6F3EC]"
                    >
                      {tag}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                  {DAYS.map((day, dIdx) => {
                    const isFriday = dIdx === 4;
                    const isSaturday = dIdx === 5;
                    const showBlocks = stepIndex >= 2;
                    const isOverloaded = stepIndex === 3 && isFriday;

                    return (
                      <div
                        key={day}
                        className={cn(
                          "flex min-h-[104px] flex-col gap-1.5 border p-1.5 transition-colors sm:p-2",
                          isOverloaded
                            ? "border-[#E6392E] bg-[#E6392E]/15"
                            : stepIndex === 1
                              ? "border-[#FFD000]/60 bg-[#FFD000]/10"
                              : "border-white/15 bg-[#111210]",
                        )}
                      >
                        <span className="font-mono text-[10px] font-bold uppercase text-white/75 sm:text-xs">
                          {day}
                        </span>

                        {stepIndex === 1 ? (
                          <span className="mt-auto h-1.5 w-full bg-[#FFD000]/70" />
                        ) : null}

                        {showBlocks && dIdx < 5 ? (
                          <motion.span
                            initial={reduced ? false : { scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.28, delay: dIdx * 0.05 }}
                            className="h-5 origin-bottom bg-[#00A859] sm:h-6"
                          />
                        ) : null}

                        {showBlocks && dIdx === 6 ? (
                          <motion.span
                            initial={reduced ? false : { scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.28, delay: 0.2 }}
                            className="h-5 origin-bottom bg-[#1A4BFF] sm:h-6"
                          />
                        ) : null}

                        {/* The block that visibly moves from Friday -> Saturday on Step 4 */}
                        {stepIndex === 2 && isFriday ? (
                          <motion.span
                            layoutId="movable-study-block"
                            className="h-5 bg-[#E6392E] sm:h-6"
                          />
                        ) : null}
                        {stepIndex === 3 && isSaturday ? (
                          <motion.span
                            layoutId="movable-study-block"
                            transition={{ type: "spring", stiffness: 280, damping: 24 }}
                            className="h-5 bg-[#FFD000] sm:h-6"
                          />
                        ) : null}

                        {isOverloaded ? (
                          <span className="mt-auto font-mono text-[9px] font-bold text-[#FFD000] sm:text-[10px]">
                            FIXED →
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
              <div className="flex items-center gap-2">
                {DEMO_STEPS.map((s, idx) => (
                  <span
                    key={s.label}
                    style={{
                      backgroundColor:
                        idx <= stepIndex ? s.color : "rgba(246,243,236,0.18)",
                    }}
                    className="h-2 w-7 transition-colors duration-300"
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!reduced ? (
                  <button
                    type="button"
                    onClick={() => setAutoPlay((p) => !p)}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-white/30 px-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:border-[#FFD000] hover:text-[#FFD000]"
                  >
                    {autoPlay ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Auto Play
                      </>
                    )}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIndex(0);
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-white/30 px-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:border-[#FFD000] hover:text-[#FFD000]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIndex((prev) => (prev + 1) % DEMO_STEPS.length);
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 bg-[#FFD000] px-5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#111210] transition hover:bg-white"
                >
                  {stepIndex === DEMO_STEPS.length - 1 ? "Replay" : "Next Step"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
