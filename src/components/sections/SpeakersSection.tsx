import { UserRound } from "lucide-react";
import type { SpeakerItem } from "@/config/schema";
import { SmartImage } from "@/components/ui/SmartImage";

/**
 * Hidden cleanly until at least one consent-confirmed speaker exists in config.
 */
export function SpeakersSection({ speakers }: { speakers: SpeakerItem[] }) {
  const confirmed = speakers.filter((s) => s.consentConfirmed);

  if (confirmed.length === 0) {
    return null;
  }

  return (
    <section
      id="speakers"
      className="border-t border-[#111210]/15 bg-[#ECE7DC] py-20 text-[#111210] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#1A4BFF]">
            Speakers &amp; Guests
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-5xl">
            Voices &amp; Mentors
          </h2>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {confirmed.map((speaker) => (
            <article key={speaker.id} className="group">
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#111210]">
                <SmartImage
                  publicId={speaker.portraitPublicId}
                  alt={speaker.portraitAlt}
                  width={400}
                  height={500}
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallback={
                    <div className="flex h-full w-full items-center justify-center text-[#F6F3EC]/40">
                      <UserRound className="h-14 w-14" />
                    </div>
                  }
                />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold">
                {speaker.name}
              </h3>
              <p className="text-sm font-medium text-[#1A4BFF]">
                {[speaker.role, speaker.organisation].filter(Boolean).join(" · ")}
              </p>
              {speaker.bio ? (
                <p className="mt-2 text-sm text-[#3A3D36]">{speaker.bio}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
