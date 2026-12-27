import type { SponsorCategory, SponsorItem } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SmartImage } from "@/components/ui/SmartImage";

const CATEGORY_ORDER: Array<{ key: SponsorCategory; label: string }> = [
  { key: "title", label: "Title Sponsors" },
  { key: "technology", label: "Technology Partners" },
  { key: "community", label: "Community Partners" },
  { key: "supporting", label: "Supporting Partners" },
];

export function SponsorsSection({ sponsors }: { sponsors: SponsorItem[] }) {
  const grouped = CATEGORY_ORDER.map((cat) => ({
    ...cat,
    items: sponsors.filter((s) => s.category === cat.key),
  })).filter((group) => group.items.length > 0);

  return (
    <section
      id="sponsors"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            eyebrow="Sponsors & Partners"
            title="Community Support"
            description="Empty categories stay hidden automatically until partnerships are confirmed."
          />
        </Reveal>

        {grouped.length === 0 ? (
          <div className="mt-10 border-y border-[var(--color-rule)] py-10">
            <p className="font-display text-xl text-slate-300">
              Confirmed sponsors and partners will be announced here.
            </p>
          </div>
        ) : (
          <div className="mt-12 space-y-12">
            {grouped.map((group) => (
              <div
                key={group.key}
                className="border-t border-[var(--color-rule)] pt-8"
              >
                <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                  {group.label}
                </h3>
                <div className="mt-6 flex flex-wrap items-center gap-12">
                  {group.items.map((sponsor) => {
                    const mark = (
                      <SmartImage
                        publicId={sponsor.logoPublicId}
                        alt={sponsor.logoAlt}
                        width={180}
                        height={60}
                        sizes="180px"
                        className="max-h-12 w-auto object-contain opacity-85 transition hover:opacity-100"
                        fallback={
                          <span className="font-display text-xl font-semibold text-slate-200 transition hover:text-white">
                            {sponsor.name}
                          </span>
                        }
                      />
                    );

                    return sponsor.websiteUrl ? (
                      <a
                        key={sponsor.id}
                        href={sponsor.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${sponsor.name}`}
                      >
                        {mark}
                      </a>
                    ) : (
                      <div key={sponsor.id}>{mark}</div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
