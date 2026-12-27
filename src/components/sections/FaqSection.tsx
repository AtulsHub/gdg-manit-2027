"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { FaqItem } from "@/config/schema";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function FaqSection({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="section-y relative border-t border-[var(--color-rule)] bg-[#040711]/55"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:px-10">
        <SectionHeader
          eyebrow="FAQ"
          title="Questions & Answers"
          description="Straightforward details on eligibility, format, prerequisites, and logistics."
        />

        <div className="mt-14 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;
            const answerText = item.answer ?? "Details will be announced soon";

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-16 w-full items-center justify-between gap-6 py-5 text-left font-display text-lg font-medium text-slate-50 transition hover:text-cyan-200 sm:text-xl"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <Minus
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-cyan-300"
                      />
                    ) : (
                      <Plus
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-slate-400"
                      />
                    )}
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-3xl pb-6 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                        {answerText}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
