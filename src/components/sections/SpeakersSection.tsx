import { Globe, UserRound } from "lucide-react";
import type { SpeakerItem } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SmartImage } from "@/components/ui/SmartImage";

export function SpeakersSection({ speakers }: { speakers: SpeakerItem[] }) {
  const confirmed = speakers.filter((s) => s.consentConfirmed);

  return (
    <section
      id="speakers"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            eyebrow="Speakers & Mentors"
            title="Guided by Builders"
            description="Profiles appear here once confirmed and approved by each speaker."
          />
        </Reveal>

        {confirmed.length === 0 ? (
          <Reveal delay={0.06}>
            <div className="mt-12 border-y border-[var(--color-rule)] py-14 sm:flex sm:items-center sm:justify-between sm:gap-8">
              <p className="font-display text-2xl font-medium text-slate-200 sm:text-3xl">
                Speaker lineup announcing soon.
              </p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--color-text-muted)] sm:mt-0 sm:text-right">
                We are confirming speakers and hands-on mentors for this
                edition. Consented bios and links will be published here.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {confirmed.map((speaker, idx) => (
              <Reveal key={speaker.id} delay={idx * 0.04}>
                <article className="flex flex-col">
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#070d1d]">
                    <SmartImage
                      publicId={speaker.portraitPublicId}
                      alt={speaker.portraitAlt}
                      width={400}
                      height={500}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="h-full w-full object-cover"
                      fallback={
                        <div className="flex h-full w-full items-center justify-center text-slate-600">
                          <UserRound className="h-14 w-14" aria-hidden="true" />
                        </div>
                      }
                    />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-medium text-slate-50">
                    {speaker.name}
                  </h3>
                  <p className="mt-1 text-sm text-cyan-300/90">
                    {[speaker.role, speaker.organisation]
                      .filter(Boolean)
                      .join(" · ") || "Speaker"}
                  </p>
                  {speaker.bio ? (
                    <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {speaker.bio}
                    </p>
                  ) : null}
                  {speaker.expertise.length > 0 ? (
                    <p className="mt-3 font-mono text-[11px] text-[var(--color-text-muted)]">
                      {speaker.expertise.join("  ·  ")}
                    </p>
                  ) : null}
                  {speaker.socials.linkedin ||
                  speaker.socials.github ||
                  speaker.socials.website ? (
                    <div className="mt-4 flex items-center gap-4">
                      {speaker.socials.linkedin ? (
                        <a
                          href={speaker.socials.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${speaker.name} on LinkedIn`}
                          className="inline-flex h-11 w-11 items-center justify-center text-slate-400 transition hover:text-white"
                        >
                          <LinkedInIcon className="h-5 w-5" />
                        </a>
                      ) : null}
                      {speaker.socials.github ? (
                        <a
                          href={speaker.socials.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${speaker.name} on GitHub`}
                          className="inline-flex h-11 w-11 items-center justify-center text-slate-400 transition hover:text-white"
                        >
                          <GitHubIcon className="h-5 w-5" />
                        </a>
                      ) : null}
                      {speaker.socials.website ? (
                        <a
                          href={speaker.socials.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${speaker.name} website`}
                          className="inline-flex h-11 w-11 items-center justify-center text-slate-400 transition hover:text-white"
                        >
                          <Globe className="h-5 w-5" />
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
