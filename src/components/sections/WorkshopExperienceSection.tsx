import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const EXPERIENCES = [
  {
    num: "01",
    title: "Interactive Learning",
    detail: "Visual breakdowns of agent architectures paired with real-time audience discussions.",
  },
  {
    num: "02",
    title: "Live Coding",
    detail: "Build, trace, and debug tool schemas, loops, and stateful graphs step by step.",
  },
  {
    num: "03",
    title: "Live Demos",
    detail: "Watch autonomous workflows interact with real APIs and handle unexpected errors.",
  },
  {
    num: "04",
    title: "Guided Experimentation",
    detail: "Dedicated lab time to customize starter agents with direct mentor feedback.",
  },
  {
    num: "05",
    title: "Open Q&A",
    detail: "Candid discussion on evaluation, latency, cost, reliability, and shipping safely.",
  },
  {
    num: "06",
    title: "Networking",
    detail: "Meet fellow students and builders to collaborate on future AI projects.",
  },
];

/**
 * Editorial asymmetric split — generous whitespace, typography-first, zero boxes.
 */
export function WorkshopExperienceSection() {
  return (
    <section
      id="experience"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <SectionHeader
              eyebrow="Workshop Format"
              title="Designed for Doing, Not Just Watching"
              description="Every block connects architectural theory directly to running agent systems so you walk away ready to ship."
            />
          </Reveal>

          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            {EXPERIENCES.map((item, idx) => (
              <Reveal key={item.num} delay={idx * 0.04}>
                <div className="border-t border-[var(--color-rule)] pt-5">
                  <span className="font-mono text-[11px] tracking-[0.22em] text-blue-300/80">
                    {item.num}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-medium text-slate-50">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
