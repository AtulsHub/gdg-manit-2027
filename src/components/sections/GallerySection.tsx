import type { GalleryPhoto } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SmartImage } from "@/components/ui/SmartImage";

/**
 * Event gallery section — intentionally hidden until consent-confirmed photos exist.
 */
export function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  const approvedPhotos = photos.filter((p) => p.consentConfirmed);

  if (approvedPhotos.length === 0) {
    return null;
  }

  return (
    <section id="gallery" className="section-y relative border-t border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Gallery"
            title="Moments From the Workshop"
            description="Selected highlights shared with attendee and speaker consent."
          />
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {approvedPhotos.map((photo, idx) => (
            <Reveal key={photo.id} delay={idx * 0.04}>
              <figure className="glass-surface overflow-hidden rounded-[var(--radius-card)]">
                <SmartImage
                  publicId={photo.publicId}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="aspect-[4/3] w-full object-cover"
                />
                {photo.caption ? (
                  <figcaption className="px-4 py-3 text-xs text-slate-300">
                    {photo.caption}
                  </figcaption>
                ) : null}
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
