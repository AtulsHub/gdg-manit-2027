"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { FaqItem } from "@/config/schema";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";

/**
 * Interactive Conversation FAQ with the GDG MANIT mascot.
 * Visitors tap any question prompt to "ask" the mascot and watch it respond.
 * Fully powered by live CMS FAQs data.
 */
export function FaqSection({ items }: { items: FaqItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const current = items.find((item) => item.id === activeId) ?? items[0];
  const answerText = current?.answer ?? "Details will be announced soon";

  return (
    <section
      id="faq"
      className="section-y relative border-t border-[var(--color-rule)] bg-[#040711]/55"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <SectionHeader
          eyebrow="Ask The Mascot"
          title="Frequently Asked Questions"
          description="Tap any question to ask our GDG MANIT guide directly."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Prompt chips */}
          <div
            role="tablist"
            aria-label="FAQ questions"
            className="flex flex-wrap gap-2.5 lg:col-span-5 lg:flex-col"
          >
            {items.map((item) => {
              const isSelected = item.id === current?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    "min-h-11 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all",
                    isSelected
                      ? "border-[#4285F4]/60 bg-[#4285F4]/15 text-white"
                      : "border-white/10 bg-white/[0.025] text-slate-300 hover:border-white/25 hover:text-white",
                  )}
                >
                  {item.question}
                </button>
              );
            })}
          </div>

          {/* Live conversation panel */}
          <div className="lg:col-span-7">
            {current ? (
              <div className="glass-surface flex min-h-[280px] flex-col justify-between gap-6 rounded-2xl p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-6"
                  >
                    {/* User message */}
                    <div className="flex justify-end">
                      <div className="max-w-md rounded-2xl rounded-tr-sm bg-[#4285F4] px-5 py-3 text-sm font-medium text-white">
                        {current.question}
                      </div>
                    </div>

                    {/* Mascot reply */}
                    <div className="flex items-start gap-3.5">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[#070d1f] p-1">
                        <Image
                          src="/mascot/gdg-mascot.png?v=2"
                          alt="GDG MANIT mascot avatar"
                          width={48}
                          height={48}
                          unoptimized
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="max-w-lg rounded-2xl rounded-tl-sm border border-white/12 bg-white/[0.05] px-5 py-4 text-sm leading-relaxed text-slate-100 sm:text-base">
                        {answerText}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <p className="border-t border-white/10 pt-4 font-mono text-[11px] text-slate-400">
                  All answers can be updated anytime from{" "}
                  <span className="text-[#8ab4f8]">/admin/dashboard</span>.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
