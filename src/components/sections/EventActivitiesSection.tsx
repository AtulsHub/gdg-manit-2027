"use client";

import { motion, useReducedMotion } from "motion/react";

const LEARN_CARDS = [
  {
    step: "01",
    title: "Meet the Agent",
    text: "What Agentic AI is, and how AI agents differ from a normal chatbot.",
    bg: "#1A4BFF",
    fg: "#F6F3EC",
    badgeBg: "#FFD000",
    badgeFg: "#111210",
    icon: "orbit",
  },
  {
    step: "02",
    title: "Agents in Action",
    text: "Where AI agents and intelligent systems are being applied.",
    bg: "#FFD000",
    fg: "#111210",
    badgeBg: "#111210",
    badgeFg: "#FFD000",
    icon: "blocks",
  },
  {
    step: "03",
    title: "Automate the Boring",
    text: "How multi-step workflows are automated, with practical use cases.",
    bg: "#00A859",
    fg: "#F6F3EC",
    badgeBg: "#111210",
    badgeFg: "#F6F3EC",
    icon: "flow",
  },
  {
    step: "04",
    title: "What Comes Next",
    text: "Industry applications and future opportunities in AI.",
    bg: "#E6392E",
    fg: "#F6F3EC",
    badgeBg: "#FFD000",
    badgeFg: "#111210",
    icon: "steps",
  },
];

function CardGlyph({ kind, color }: { kind: string; color: string }) {
  if (kind === "orbit") {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
        <circle cx="24" cy="24" r="16" stroke={color} strokeWidth="2.5" strokeDasharray="4 4" />
        <circle cx="24" cy="24" r="6" fill={color} />
        <circle cx="24" cy="8" r="3.5" fill={color} />
      </svg>
    );
  }
  if (kind === "blocks") {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
        <rect x="8" y="8" width="14" height="14" fill={color} />
        <rect x="26" y="8" width="14" height="14" stroke={color} strokeWidth="2.5" />
        <rect x="8" y="26" width="14" height="14" stroke={color} strokeWidth="2.5" />
        <rect x="26" y="26" width="14" height="14" fill={color} />
      </svg>
    );
  }
  if (kind === "flow") {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
        <circle cx="10" cy="24" r="5" fill={color} />
        <circle cx="24" cy="12" r="5" stroke={color} strokeWidth="2.5" />
        <circle cx="24" cy="36" r="5" stroke={color} strokeWidth="2.5" />
        <circle cx="38" cy="24" r="5" fill={color} />
        <path d="M14 21 L20 15 M14 27 L20 33 M28 15 L34 21 M28 33 L34 27" stroke={color} strokeWidth="2.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
      <rect x="8" y="30" width="8" height="10" fill={color} />
      <rect x="20" y="22" width="8" height="18" fill={color} />
      <rect x="32" y="10" width="8" height="30" fill={color} />
    </svg>
  );
}

/**
 * "What You'll Learn" — 4 connected Bauhaus cards revealing on scroll.
 */
export function EventActivitiesSection() {
  const reduced = useReducedMotion();

  return (
    <section
      id="learn"
      className="border-b border-[#111210]/15 bg-[#F6F3EC] py-20 text-[#111210] lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#00A859]">
              02 — What You&apos;ll Learn
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              What we&apos;ll cover
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#262924]">
            A focused afternoon on Agentic AI &amp; Automation — built for
            curious minds.
          </p>
        </div>

        {/* Connected 4-Card Flow */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-8 left-8 hidden h-[3px] -translate-y-1/2 bg-[#111210] lg:block"
          />

          <ol className="relative z-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LEARN_CARDS.map((card, idx) => (
              <motion.li
                key={card.step}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.48,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={
                  {
                    backgroundColor: card.bg,
                    color: card.fg,
                    "--learn-strip": card.bg,
                  } as React.CSSProperties
                }
                data-learn-card={card.step}
                className="learn-card group flex min-h-[132px] flex-col justify-between border-2 border-[#111210] p-4 shadow-[4px_4px_0_0_#111210] transition-transform duration-200 hover:-translate-y-1.5 hover:shadow-[8px_8px_0_0_#111210] sm:min-h-[268px] sm:p-7 sm:shadow-[5px_5px_0_0_#111210]"
              >
                <div className="flex items-start justify-between">
                  <span
                    style={{
                      backgroundColor: card.badgeBg,
                      color: card.badgeFg,
                    }}
                    className="px-2 py-0.5 font-mono text-xs font-bold"
                  >
                    {card.step}
                  </span>
                  <div className="hidden transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 sm:block">
                    <CardGlyph kind={card.icon} color={card.fg} />
                  </div>
                </div>

                <div className="mt-3 sm:mt-8">
                  <h3 className="font-display text-lg leading-tight font-bold tracking-[-0.03em] sm:text-2xl">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-snug opacity-95 sm:mt-3 sm:leading-relaxed">
                    {card.text}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>

        <p className="mt-8 border-t border-[#111210]/15 pt-5 text-sm font-medium text-[#262924]">
          The session format and expert/guest details will be confirmed by the
          organising team.
        </p>
      </div>
    </section>
  );
}
