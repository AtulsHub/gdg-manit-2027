"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";

interface WorkflowStage {
  id: string;
  index: string;
  label: string;
  short: string;
  headline: string;
  detail: string;
  accent: string;
}

const STAGES: WorkflowStage[] = [
  {
    id: "goal",
    index: "01",
    label: "Goal",
    short: "Intent & constraints",
    headline: "Start with an outcome, not micro-prompts.",
    detail:
      "You define the high-level objective and success criteria. The agent frames what must be true before doing any work.",
    accent: "text-blue-300",
  },
  {
    id: "reason",
    index: "02",
    label: "Reason",
    short: "Analyze context",
    headline: "Think before acting.",
    detail:
      "The model evaluates available information, spots missing facts, and weighs trade-offs instead of guessing blindly.",
    accent: "text-indigo-300",
  },
  {
    id: "plan",
    index: "03",
    label: "Plan",
    short: "Decompose steps",
    headline: "Turn ambiguity into a clear path.",
    detail:
      "Complex goals are broken into ordered sub-tasks with dependencies, checkpoints, and fallback options.",
    accent: "text-violet-300",
  },
  {
    id: "tool",
    index: "04",
    label: "Tool Use",
    short: "External capabilities",
    headline: "Reach beyond frozen training data.",
    detail:
      "The agent selects structured tools—APIs, search, databases, or code runners—using validated schemas.",
    accent: "text-cyan-300",
  },
  {
    id: "execution",
    index: "05",
    label: "Execution",
    short: "Multi-step action",
    headline: "Carry out actions with typed state.",
    detail:
      "Each step executes sequentially or in parallel while preserving context across transitions and retries.",
    accent: "text-blue-300",
  },
  {
    id: "evaluation",
    index: "06",
    label: "Evaluation",
    short: "Verify & adapt",
    headline: "Inspect the output. Loop if needed.",
    detail:
      "Results are checked against the original goal. If something fails or drifts, control loops back to Reason to adapt.",
    accent: "text-violet-300",
  },
  {
    id: "result",
    index: "07",
    label: "Result",
    short: "Verified outcome",
    headline: "Deliver something you can trust.",
    detail:
      "Once criteria pass, the agent produces a grounded, structured final answer or completed workflow action.",
    accent: "text-emerald-300",
  },
];

export function AboutSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STAGES[activeIndex] ?? STAGES[0]!;

  return (
    <section
      id="about"
      className="section-y relative overflow-hidden"
    >
      {/* Soft atmospheric light behind the workflow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[-10%] h-[520px] w-[620px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.1),transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Asymmetric editorial intro */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="What Is Agentic AI"
              title="AI That Doesn’t Just Think. It Acts."
            />
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-[17px]">
              Standard chat models map one prompt to one reply and stop. Agentic
              AI closes the loop—reasoning, planning, invoking tools, evaluating
              evidence, and adapting until the job is done.
            </p>
            <div className="mt-5 flex items-center gap-3 font-mono text-xs text-[var(--color-text-muted)]">
              <span className="line-through opacity-60">Prompt → Response</span>
              <span className="text-cyan-300">vs.</span>
              <span className="text-slate-100">Autonomous feedback loop</span>
            </div>
          </div>
        </div>

        {/* Interactive Node Flow Visualization */}
        <div className="mt-16 border-t border-[var(--color-rule)] pt-12">
          {/* Desktop / Horizontal connected SVG track */}
          <div className="relative overflow-x-auto pb-4">
            <div className="min-w-[760px]">
              {/* Flowing connector line */}
              <svg
                viewBox="0 0 1000 32"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="mb-[-18px] h-8 w-full px-8"
              >
                <defs>
                  <linearGradient id="wf-line" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="50%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 16 H1000"
                  stroke="rgba(148,163,184,0.18)"
                  strokeWidth="1.5"
                />
                <path
                  d="M0 16 H1000"
                  stroke="url(#wf-line)"
                  strokeWidth="2"
                  strokeDasharray="10 10"
                  className="animate-flow-stroke"
                />
              </svg>

              <div
                role="tablist"
                aria-label="Agentic AI execution stages"
                className="relative z-10 grid grid-cols-7 gap-3"
              >
                {STAGES.map((stage, idx) => {
                  const isActive = idx === activeIndex;
                  const isPast = idx < activeIndex;
                  return (
                    <button
                      key={stage.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveIndex(idx)}
                      className="group flex flex-col items-start text-left focus-visible:outline-offset-4"
                    >
                      <span
                        className={cn(
                          "mb-5 flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300",
                          isActive
                            ? "scale-125 border-cyan-300 bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.85)]"
                            : isPast
                              ? "border-blue-400/70 bg-blue-500/40"
                              : "border-slate-600 bg-[#02040a] group-hover:border-slate-300",
                        )}
                      />
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--color-text-muted)]">
                        {stage.index}
                      </span>
                      <span
                        className={cn(
                          "mt-1 font-display text-base font-semibold transition-colors",
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-200",
                        )}
                      >
                        {stage.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                        {stage.short}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle feedback loop arc returning from Evaluation -> Reason */}
              <svg
                viewBox="0 0 1000 44"
                fill="none"
                aria-hidden="true"
                className="mt-6 h-10 w-full"
              >
                <path
                  d="M785 4 V22 Q785 34 773 34 H228 Q216 34 216 22 V6"
                  stroke="rgba(167,139,250,0.45)"
                  strokeWidth="1.25"
                  strokeDasharray="6 6"
                  className="animate-flow-stroke"
                />
                <path
                  d="M210 13 L216 5 L222 13"
                  stroke="#a78bfa"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="500"
                  y="30"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  feedback loop — evaluate &amp; adapt returns to Reason
                </text>
              </svg>
            </div>
          </div>

          {/* Open editorial stage spotlight (zero card box) */}
          <div className="mt-8 grid gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-3">
              <span className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--color-text-muted)]">
                Stage {current.index} / 07
              </span>
              <p
                className={cn(
                  "mt-2 font-display text-3xl font-semibold sm:text-4xl",
                  current.accent,
                )}
              >
                {current.label}
              </p>
            </div>

            <div className="min-h-[112px] lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="font-display text-2xl font-medium text-slate-50 sm:text-3xl">
                    {current.headline}
                  </h3>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)]">
                    {current.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex lg:col-span-2 lg:justify-end">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % STAGES.length)
                }
                className="link-underline min-h-11 font-mono text-xs uppercase tracking-[0.2em] text-cyan-300 hover:text-cyan-200"
              >
                Next step
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
