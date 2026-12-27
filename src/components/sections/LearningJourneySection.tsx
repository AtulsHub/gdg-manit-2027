"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Cpu, Sparkles } from "lucide-react";
import type { TopicsConfig } from "@/config/schema";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";

const STAGE_META: Record<
  string,
  { label: string; color: string; dot: string }
> = {
  Foundations: {
    label: "Stage 01 — Foundations",
    color: "text-[#4285F4]",
    dot: "#4285F4",
  },
  "Core Mechanics": {
    label: "Stage 02 — Core Mechanics",
    color: "text-[#34A853]",
    dot: "#34A853",
  },
  Orchestration: {
    label: "Stage 03 — Memory & Orchestration",
    color: "text-[#FBBC05]",
    dot: "#FBBC05",
  },
  Production: {
    label: "Stage 04 — Advanced Agent Systems",
    color: "text-[#EA4335]",
    dot: "#EA4335",
  },
};

const PHASE_ORDER = [
  "Foundations",
  "Core Mechanics",
  "Orchestration",
  "Production",
] as const;

/**
 * THE AGENT EVOLUTION MAP — Interactive skill tree radiating through
 * 4 evolutionary stages toward an Autonomous AI Agent destination.
 * Fully powered by live CMS topics data.
 */
export function LearningJourneySection({ topics }: { topics: TopicsConfig }) {
  const [selectedId, setSelectedId] = useState(topics.items[0]?.id ?? "");
  const active =
    topics.items.find((t) => t.id === selectedId) ?? topics.items[0];
  const activeMeta = active
    ? (STAGE_META[active.phase] ?? STAGE_META.Foundations!)
    : STAGE_META.Foundations!;

  const grouped = PHASE_ORDER.map((phase) => ({
    phase,
    meta: STAGE_META[phase]!,
    items: topics.items.filter((t) => t.phase === phase),
  })).filter((g) => g.items.length > 0);

  return (
    <section
      id="journey"
      className="section-y relative overflow-hidden border-t border-[var(--color-rule)] bg-[#040712]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[520px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(66,133,244,0.12),rgba(52,168,83,0.08)_45%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeader
          eyebrow="The Agent Evolution Map"
          title="Interactive Skill Tree"
          description={topics.note}
          badge={topics.isConfirmedSyllabus ? undefined : "Proposed Syllabus"}
        />

        {/* Central AI Core Banner */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--color-rule)] py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4285F4]/40 bg-[#4285F4]/15 text-[#8ab4f8]">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                Origin Core
              </p>
              <p className="font-display text-base font-semibold text-white">
                LLM Reasoning Engine
              </p>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-px flex-1 bg-[linear-gradient(90deg,#4285F4,#34A853,#FBBC05,#EA4335)] opacity-55 sm:mx-6 sm:block"
          />

          <div className="flex items-center gap-3">
            <div className="sm:text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                Destination
              </p>
              <p className="font-display text-base font-semibold text-white">
                Autonomous AI Agent
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#34A853]/40 bg-[#34A853]/15 text-emerald-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Interactive Skill Tree + Live Detail Panel */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {grouped.map((group) => (
              <div key={group.phase} className="relative pl-6">
                {/* Vertical branching stem */}
                <span
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[5px] w-px"
                  style={{ backgroundColor: `${group.meta.dot}55` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-2 left-0 h-[11px] w-[11px] rounded-full"
                  style={{ backgroundColor: group.meta.dot }}
                />

                <h3
                  className={cn(
                    "font-mono text-xs font-semibold uppercase tracking-[0.2em]",
                    group.meta.color,
                  )}
                >
                  {group.meta.label}
                </h3>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {group.items.map((topic) => {
                    const isActive = topic.id === active?.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedId(topic.id)}
                        className={cn(
                          "group inline-flex min-h-11 items-center gap-2.5 rounded-xl border px-4 py-2 text-left text-sm transition-all duration-200",
                          isActive
                            ? "border-white/60 bg-white/[0.09] text-white shadow-[0_8px_28px_-10px_rgba(66,133,244,0.55)]"
                            : "border-white/12 bg-white/[0.025] text-slate-300 hover:border-white/30 hover:text-white",
                        )}
                      >
                        <span
                          className="font-mono text-[11px] font-semibold"
                          style={{ color: group.meta.dot }}
                        >
                          {String(topic.order).padStart(2, "0")}
                        </span>
                        <span className="font-medium">{topic.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Sticky node detail inspector */}
          <div className="lg:col-span-5">
            {active ? (
              <div className="glass-surface rounded-2xl p-6 sm:p-8 lg:sticky lg:top-24">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold uppercase tracking-[0.2em]",
                          activeMeta.color,
                        )}
                      >
                        Module {String(active.order).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {active.phase}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                      {active.title}
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                      {active.summary}
                    </p>

                    <div className="mt-6 border-t border-white/10 pt-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                        Key Concepts &amp; Skills
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {active.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
