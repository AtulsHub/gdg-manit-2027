import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const AUDIENCE = [
  {
    label: "College Students",
    detail: "BTech, BCA, MCA, CS, and allied engineering or science branches.",
  },
  {
    label: "Developers",
    detail: "Builders integrating tool-using agents into real software systems.",
  },
  {
    label: "AI Enthusiasts",
    detail: "Learners exploring the leap from prompting to autonomous execution.",
  },
  {
    label: "Beginners",
    detail: "First-timers starting with clear mental models and guided labs.",
  },
];

export function WhoShouldAttendSection({
  prerequisites,
}: {
  prerequisites: string;
}) {
  return (
    <section
      id="audience"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <SectionHeader
              eyebrow="Who Should Attend"
              title="New to AI agents? That's fine."
              description={prerequisites}
            />
          </Reveal>

          <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] lg:col-span-7">
            {AUDIENCE.map((item) => (
              <div
                key={item.label}
                className="grid gap-2 py-6 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-6"
              >
                <dt className="font-display text-xl font-medium text-slate-50">
                  {item.label}
                </dt>
                <dd className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
