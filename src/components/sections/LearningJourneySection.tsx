"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TopicsConfig } from "@/config/schema";
import { SectionHeader } from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

const PHASE_ACCENT: Record<string, string> = {
  Foundations: "text-blue-300",
  "Core Mechanics": "text-cyan-300",
  Orchestration: "text-violet-300",
  Production: "text-emerald-300",
};

/**
 * Horizontal scroll-linked Learning Journey (our single pinned GSAP sequence on desktop).
 * Falls back cleanly to a vertical editorial list on mobile and reduced motion.
 */
export function LearningJourneySection({ topics }: { topics: TopicsConfig }) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const track = trackRef.current;
    if (!section || !pinEl || !track) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const getDistance = () =>
            Math.max(0, track.scrollWidth - pinEl.clientWidth + 80);

          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.max(900, getDistance() * 1.15)}`,
              pin: pinEl,
              scrub: 0.55,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (barRef.current) {
                  barRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
                }
              },
            },
          });
        },
      );
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[var(--color-rule)] bg-[#040712]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/3 h-[420px] w-[720px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.12),transparent_70%)] blur-3xl"
      />

      <div
        ref={pinRef}
        className="relative z-10 mx-auto flex max-w-full flex-col justify-center py-20 lg:min-h-[100dvh] lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeader
              eyebrow="Learning Journey"
              title="Twelve Modules. One Autonomous Stack."
              description={topics.note}
              badge={topics.isConfirmedSyllabus ? undefined : "Proposed Syllabus"}
            />
            <p className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-muted)] lg:block">
              Scroll to traverse →
            </p>
          </div>
        </div>

        {/* Horizontal track on desktop, vertical list on mobile */}
        <ol
          ref={trackRef}
          className="mt-12 grid gap-0 px-5 sm:px-8 lg:mt-14 lg:flex lg:w-max lg:flex-nowrap lg:gap-12 lg:px-10"
        >
          {topics.items.map((topic) => (
            <li
              key={topic.id}
              className="relative border-t border-[var(--color-rule)] py-7 lg:w-[340px] lg:shrink-0 lg:border-t-0 lg:border-l lg:py-4 lg:pl-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none block font-display text-5xl font-light leading-none tracking-tight text-white/[0.12] lg:text-7xl"
              >
                {String(topic.order).padStart(2, "0")}
              </span>
              <p
                className={`mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.24em] ${PHASE_ACCENT[topic.phase] ?? "text-slate-400"}`}
              >
                {topic.phase}
              </p>
              <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-slate-50">
                {topic.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {topic.summary}
              </p>
              <p className="mt-4 font-mono text-[11px] text-[var(--color-text-muted)]">
                {topic.tags.join("  ·  ")}
              </p>
            </li>
          ))}
        </ol>

        {/* Subtle scrub progress line (desktop) */}
        <div className="mx-auto mt-14 hidden w-full max-w-7xl px-10 lg:block">
          <div className="h-px w-full bg-white/[0.08]">
            <div
              ref={barRef}
              className="h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-300"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
