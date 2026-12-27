import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const REASONS = [
  {
    num: "01",
    title: "Strong Foundations",
    description:
      "Clear mental models of how agentic systems differ from single-turn prompt wrappers.",
  },
  {
    num: "02",
    title: "Autonomous Workflows",
    description:
      "Design cyclical reasoning, planning, and tool-use architectures with sensible guardrails.",
  },
  {
    num: "03",
    title: "Practical Applications",
    description:
      "Patterns built for real software engineering, research, and automation problems.",
  },
  {
    num: "04",
    title: "Live Demonstrations",
    description:
      "Watch agents call external tools, inspect state, and recover from errors on stage.",
  },
  {
    num: "05",
    title: "Hands-On Projects",
    description:
      "Move beyond slides by adapting and running working agent templates on your laptop.",
  },
  {
    num: "06",
    title: "Mentors & Peers",
    description:
      "Collaborate directly with mentors and builders across your campus developer community.",
  },
  {
    num: "07",
    title: "Modern Tooling",
    description:
      "Hands-on exposure to structured outputs, tool calling, retrieval, and stateful graphs.",
  },
  {
    num: "08",
    title: "Skills That Compound",
    description:
      "Leave with patterns ready for hackathons, internships, research, and capstone builds.",
  },
];

/**
 * Editorial numbered index separated by hairline rules — no repetitive card boxes.
 */
export function WhyAttendSection() {
  return (
    <section
      id="why-attend"
      className="section-y relative border-t border-[var(--color-rule)] bg-[#040711]/55"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeader
                eyebrow="Why Attend"
                title="Built for Builders, Not Spectators"
                description="Eight reasons this session is worth your weekend — designed to take you from curiosity to running code."
              />
            </div>
          </Reveal>

          <ol className="lg:col-span-8">
            {REASONS.map((item, idx) => (
              <Reveal key={item.num} delay={idx * 0.03}>
                <li className="group grid gap-3 border-t border-[var(--color-rule)] py-7 transition-colors hover:border-cyan-400/40 sm:grid-cols-[72px_220px_1fr] sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs font-medium tracking-[0.2em] text-cyan-300/80">
                    {item.num}
                  </span>
                  <h3 className="font-display text-xl font-medium text-slate-50 transition-transform duration-300 group-hover:translate-x-1">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
                    {item.description}
                  </p>
                </li>
              </Reveal>
            ))}
            <li
              aria-hidden="true"
              className="border-t border-[var(--color-rule)]"
            />
          </ol>
        </div>
      </div>
    </section>
  );
}
