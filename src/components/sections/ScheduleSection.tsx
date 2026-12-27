import type { ScheduleItem } from "@/config/schema";
import { formatEventTimeIST } from "@/lib/date";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const TYPE_LABEL: Record<ScheduleItem["type"], string> = {
  opening: "Opening",
  talk: "Talk",
  architecture: "Architecture",
  orchestration: "Orchestration",
  demo: "Live Demo",
  "hands-on": "Hands-On",
  showcase: "Showcase",
  qa: "Q&A",
  closing: "Closing",
};

function getSessionTime(item: ScheduleItem): string {
  if (item.timeLabel) return item.timeLabel;
  const start = formatEventTimeIST(item.startTime);
  const end = formatEventTimeIST(item.endTime);
  if (start && end) return `${start} – ${end} IST`;
  if (start) return `${start} IST`;
  return "TBA";
}

/**
 * Clean conference agenda laid out strictly with hairline rules — no boxed cards.
 */
export function ScheduleSection({ items }: { items: ScheduleItem[] }) {
  const hasAnyConfirmedTime = items.some(
    (item) => Boolean(item.startTime || item.timeLabel),
  );

  return (
    <section
      id="schedule"
      className="section-y relative border-t border-[var(--color-rule)] bg-[#040711]/55"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            eyebrow="Schedule"
            title="Workshop Agenda"
            description={
              hasAnyConfirmedTime
                ? "All timings are displayed in India Standard Time (IST)."
                : "Planned sequence of sessions. Exact start and end timings will be published soon."
            }
            badge={hasAnyConfirmedTime ? undefined : "Timings TBA"}
          />
        </Reveal>

        <ol className="mt-14 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
          {items.map((item) => {
            const timeText = getSessionTime(item);
            return (
              <li
                key={item.id}
                className="grid gap-3 py-7 transition-colors hover:bg-white/[0.015] sm:grid-cols-[160px_1fr_140px] sm:items-baseline sm:gap-8 sm:px-2"
              >
                <span className="font-mono text-sm text-cyan-300/90">
                  {timeText}
                </span>
                <div>
                  <h3 className="font-display text-xl font-medium text-slate-50">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {item.description}
                  </p>
                  {item.speaker ? (
                    <p className="mt-2 font-mono text-xs text-blue-200">
                      {item.speaker}
                    </p>
                  ) : null}
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-muted)] sm:text-right">
                  {TYPE_LABEL[item.type]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
