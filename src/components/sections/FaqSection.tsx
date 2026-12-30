"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, List } from "lucide-react";
import type { FaqItem } from "@/config/schema";
import { cn } from "@/lib/cn";

type CategoryId = "all" | "workshop" | "details";

const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: "all", label: "All" },
  { id: "workshop", label: "Workshop" },
  { id: "details", label: "Details" },
];

function getCategory(id: string): CategoryId {
  if (["what-is-agentic-ai", "who-can-attend", "experience"].includes(id)) {
    return "workshop";
  }
  return "details";
}

function TypingDots() {
  return (
    <span
      aria-label="Robot is typing"
      className="inline-flex items-center gap-1.5 py-1"
    >
      <motion.span
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: 0 }}
        className="h-2 w-2 rounded-full bg-[#1A4BFF]"
      />
      <motion.span
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: 0.14 }}
        className="h-2 w-2 rounded-full bg-[#E6392E]"
      />
      <motion.span
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: 0.28 }}
        className="h-2 w-2 rounded-full bg-[#00A859]"
      />
    </span>
  );
}

/**
 * "Ask the Robot" FAQ:
 * - Mobile (< 768px): single ~70dvh chat card with Top filters, Middle scrollable Q&A,
 *   Bottom swipeable 44px+ question chip row (with next chip peeking), plus "See all"
 *   accordion below closed by default.
 * - Desktop (>= 768px): unchanged 2-column layout with "See all" toggle.
 */
export function FaqSection({ items }: { items: FaqItem[] }) {
  const reduced = useReducedMotion();
  const mobileScrollRef = useRef<HTMLDivElement>(null);

  const [category, setCategory] = useState<CategoryId>("all");
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [isTyping, setIsTyping] = useState(false);

  // Desktop "See all" toggle
  const [showAllDesktop, setShowAllDesktop] = useState(false);
  // Mobile "See all" accordion (below card, closed by default)
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [openAccId, setOpenAccId] = useState<string | null>(items[0]?.id ?? null);

  const filtered =
    category === "all"
      ? items
      : items.filter((item) => getCategory(item.id) === category);

  const current =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? items[0];

  const handleSelectQuestion = (id: string) => {
    setSelectedId(id);
    // Reset internal mobile chat scroll to top cleanly (zero page jumping)
    if (mobileScrollRef.current) {
      mobileScrollRef.current.scrollTop = 0;
    }
    if (reduced) {
      setIsTyping(false);
      return;
    }
    setIsTyping(true);
  };

  useEffect(() => {
    if (!isTyping) return;
    const t = window.setTimeout(() => setIsTyping(false), 480);
    return () => window.clearTimeout(t);
  }, [isTyping, selectedId]);

  const answerText = current?.answer ?? "Details will be announced soon.";

  const handleCategoryChange = (catId: CategoryId) => {
    setCategory(catId);
    const firstMatch =
      catId === "all"
        ? items[0]
        : items.find((i) => getCategory(i.id) === catId);
    if (firstMatch) handleSelectQuestion(firstMatch.id);
  };

  return (
    <section
      id="faq"
      className="bg-[#F6F3EC] py-16 text-[#111210] md:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end md:pb-8">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#E6392E]">
              05 — Ask the Robot
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-4xl lg:text-5xl">
              Got Questions? Ask Away.
            </h2>
          </div>

          {/* Desktop "See all" toggle */}
          <button
            type="button"
            aria-expanded={showAllDesktop}
            onClick={() => setShowAllDesktop((p) => !p)}
            className="hidden min-h-11 w-fit items-center gap-2 border-2 border-[#111210] bg-transparent px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111210] transition hover:bg-[#111210] hover:text-[#FFD000] md:inline-flex"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            {showAllDesktop ? "Back to Robot Chat" : "See all"}
          </button>
        </div>

        {/* ──────────────────────────────────────────────────────────────
            MOBILE LAYOUT (< 768px): Single ~70dvh 3-part Chat Card
            + "See all" accordion below (closed by default)
        ────────────────────────────────────────────────────────────── */}
        <div className="md:hidden">
          <div className="flex h-[70dvh] min-h-[420px] max-h-[640px] flex-col overflow-hidden border-2 border-[#111210] bg-[#ECE7DC]">
            {/* PART 1: Top Category Filters */}
            <div
              role="tablist"
              aria-label="Filter FAQ by category"
              className="flex shrink-0 gap-1.5 overflow-x-auto border-b-2 border-[#111210]/15 bg-[#F6F3EC] px-3 py-2.5"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={cn(
                      "min-h-[38px] shrink-0 border-2 px-3 font-mono text-xs font-bold uppercase tracking-[0.08em] transition",
                      active
                        ? "border-[#111210] bg-[#111210] text-[#FFD000]"
                        : "border-[#111210]/20 bg-[#ECE7DC] text-[#111210]",
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* PART 2: Middle Scrollable Selected Question + Robot Answer */}
            <div
              ref={mobileScrollRef}
              aria-live="polite"
              className="min-h-0 flex-1 overflow-y-auto px-3.5 py-4"
            >
              {current ? (
                <div className="flex flex-col gap-4">
                  {/* Question bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[88%] break-words bg-[#111210] px-4 py-2.5 text-sm font-semibold leading-snug text-[#FFD000]">
                      {current.question}
                    </div>
                  </div>

                  {/* Robot reply */}
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#111210] bg-[#F6F3EC] p-0.5">
                      <Image
                        src="/mascot/gdg-mascot.png?v=2"
                        alt="GENX robot guide"
                        width={40}
                        height={40}
                        unoptimized
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-h-[48px] max-w-[85%] break-words border-2 border-[#111210] bg-[#F6F3EC] px-4 py-3 text-sm leading-relaxed font-medium text-[#111210]">
                      {isTyping ? (
                        <TypingDots />
                      ) : (
                        <motion.p
                          key={current.id}
                          initial={reduced ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          {answerText}
                        </motion.p>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* PART 3: Bottom Single Horizontal Swipeable Chip Row (44px+ tall, next chip peeks) */}
            <div className="shrink-0 border-t-2 border-[#111210]/15 bg-[#F6F3EC] py-2.5">
              <div
                aria-label="Swipeable question chips"
                className="flex flex-nowrap gap-2 overflow-x-auto px-3 pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {filtered.map((item) => {
                  const isSelected = item.id === current?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleSelectQuestion(item.id);
                      }}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex min-h-[44px] max-w-[76vw] shrink-0 items-center border-2 px-3.5 py-2 text-left text-xs font-bold leading-tight transition",
                        isSelected
                          ? "border-[#1A4BFF] bg-[#1A4BFF] text-white"
                          : "border-[#111210]/25 bg-[#ECE7DC] text-[#111210]",
                      )}
                    >
                      <span className="line-clamp-2">{item.question}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* "See all" Accordion BELOW the mobile card, closed by default */}
          <div className="mt-4">
            <button
              type="button"
              aria-expanded={showAllMobile}
              aria-controls="faq-mobile-all-accordion"
              onClick={() => setShowAllMobile((p) => !p)}
              className="flex min-h-[46px] w-full items-center justify-between border-2 border-[#111210] bg-transparent px-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111210]"
            >
              <span className="inline-flex items-center gap-2">
                <List className="h-4 w-4" aria-hidden="true" />
                {showAllMobile ? "Hide all questions" : `See all (${filtered.length})`}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  showAllMobile && "rotate-180",
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {showAllMobile ? (
                <motion.div
                  id="faq-mobile-all-accordion"
                  initial={reduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden border-x-2 border-b-2 border-[#111210] bg-[#ECE7DC]"
                >
                  <div className="divide-y divide-[#111210]/15 px-3">
                    {filtered.map((item, idx) => {
                      const isOpen = openAccId === item.id;
                      return (
                        <div key={item.id}>
                          <h3>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={`faq-m-acc-${item.id}`}
                              onClick={() => setOpenAccId(isOpen ? null : item.id)}
                              className="flex min-h-[48px] w-full items-center justify-between gap-3 py-3 text-left font-display text-sm font-bold text-[#111210]"
                            >
                              <span className="flex items-baseline gap-2.5">
                                <span className="font-mono text-xs text-[#3A3D36]">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                                {item.question}
                              </span>
                              <ChevronDown
                                className={cn(
                                  "h-4 w-4 shrink-0 transition-transform duration-200",
                                  isOpen && "rotate-180 text-[#1A4BFF]",
                                )}
                              />
                            </button>
                          </h3>
                          {isOpen ? (
                            <p
                              id={`faq-m-acc-${item.id}`}
                              className="pb-4 pl-7 text-sm leading-relaxed text-[#262924]"
                            >
                              {item.answer ?? "Details will be announced soon."}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* ──────────────────────────────────────────────────────────────
            DESKTOP LAYOUT (>= 768px): Unchanged 2-column Ask the Robot
        ────────────────────────────────────────────────────────────── */}
        <div className="hidden md:block">
          <div
            role="tablist"
            aria-label="Filter FAQ by category"
            className="mb-8 flex flex-wrap gap-2 border-b border-[#111210]/15 pb-5"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={cn(
                    "min-h-10 border-2 px-4 font-mono text-xs font-bold uppercase tracking-[0.12em] transition",
                    active
                      ? "border-[#111210] bg-[#111210] text-[#FFD000]"
                      : "border-[#111210]/20 bg-[#ECE7DC] text-[#111210] hover:border-[#111210]",
                  )}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {!showAllDesktop ? (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="flex flex-wrap content-start gap-2.5 lg:col-span-5">
                {filtered.map((item) => {
                  const isSelected = item.id === current?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectQuestion(item.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "min-h-11 border-2 px-4 py-2.5 text-left text-sm font-semibold transition",
                        isSelected
                          ? "border-[#1A4BFF] bg-[#1A4BFF] text-white"
                          : "border-[#111210]/20 bg-[#ECE7DC] text-[#111210] hover:border-[#111210]",
                      )}
                    >
                      {item.question}
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                {current ? (
                  <div
                    aria-live="polite"
                    className="flex min-h-[260px] flex-col justify-between gap-6 border-2 border-[#111210] bg-[#ECE7DC] p-6 sm:p-8"
                  >
                    <div className="flex justify-end">
                      <div className="max-w-md bg-[#111210] px-5 py-3 text-sm font-semibold text-[#FFD000] sm:text-base">
                        {current.question}
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#111210] bg-[#F6F3EC] p-1">
                        <Image
                          src="/mascot/gdg-mascot.png?v=2"
                          alt="GENX robot guide"
                          width={48}
                          height={48}
                          unoptimized
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-h-[56px] max-w-xl border-2 border-[#111210] bg-[#F6F3EC] px-5 py-4 text-sm leading-relaxed font-medium text-[#111210] sm:text-base">
                        {isTyping ? (
                          <TypingDots />
                        ) : (
                          <motion.p
                            key={current.id}
                            initial={reduced ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22 }}
                          >
                            {answerText}
                          </motion.p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#111210]/15 border-y border-[#111210]/15">
              {filtered.map((item, idx) => {
                const isOpen = openAccId === item.id;
                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-acc-${item.id}`}
                        onClick={() => setOpenAccId(isOpen ? null : item.id)}
                        className="flex min-h-15 w-full items-center justify-between gap-4 py-4 text-left font-display text-lg font-bold transition hover:text-[#1A4BFF]"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-xs text-[#3A3D36]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {item.question}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-5 w-5 shrink-0 transition-transform duration-200",
                            isOpen && "rotate-180 text-[#1A4BFF]",
                          )}
                        />
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          id={`faq-acc-${item.id}`}
                          initial={reduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-8 text-sm leading-relaxed text-[#262924] sm:text-base">
                            {item.answer ?? "Details will be announced soon."}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
