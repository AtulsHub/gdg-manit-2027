import type { EventConfig } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function BeforeYouComeSection({
  items,
}: {
  items: EventConfig["beforeYouCome"];
}) {
  const allPending = items.every((item) => !item.isConfirmed);

  return (
    <section
      id="prepare"
      className="section-y relative border-t border-[var(--color-rule)] bg-[#040711]/55"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            eyebrow="Before You Come"
            title="Preparation Checklist"
            description="Hardware, software, developer accounts, and API keys required for the hands-on session."
            badge={allPending ? "Details TBA" : undefined}
          />
        </Reveal>

        <dl className="mt-14 grid gap-x-12 gap-y-0 border-t border-[var(--color-rule)] sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-6 border-b border-[var(--color-rule)] py-7"
            >
              <div>
                <dt className="font-display text-xl font-medium text-slate-50">
                  {item.title}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {item.detail ?? "Details will be announced soon."}
                </dd>
              </div>
              <span
                className={
                  item.isConfirmed
                    ? "shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300"
                    : "shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]"
                }
              >
                {item.isConfirmed ? "Ready" : "TBA"}
              </span>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
