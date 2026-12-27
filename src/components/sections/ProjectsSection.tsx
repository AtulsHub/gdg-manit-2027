import { ArrowUpRight } from "lucide-react";
import type { ProjectsConfig } from "@/config/schema";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/cn";

const ART_THEME: Record<
  string,
  { c1: string; c2: string; nodes: [string, string, string, string] }
> = {
  research: {
    c1: "#60a5fa",
    c2: "#22d3ee",
    nodes: ["Query", "Search", "Verify", "Synthesis"],
  },
  planner: {
    c1: "#a78bfa",
    c2: "#60a5fa",
    nodes: ["Goal", "Decompose", "Validate", "Execute"],
  },
  coding: {
    c1: "#22d3ee",
    c2: "#818cf8",
    nodes: ["Context", "Patch", "Test", "Review"],
  },
  automation: {
    c1: "#60a5fa",
    c2: "#a78bfa",
    nodes: ["Trigger", "Route", "API Call", "Approve"],
  },
  "multi-agent": {
    c1: "#c084fc",
    c2: "#22d3ee",
    nodes: ["Planner", "Researcher", "Builder", "Critic"],
  },
};

function EditorialArtwork({ variant }: { variant: string }) {
  const t = ART_THEME[variant] ?? ART_THEME.research!;
  return (
    <svg
      viewBox="0 0 640 340"
      fill="none"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <radialGradient id={`art-g-${variant}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={t.c1} stopOpacity="0.28" />
          <stop offset="55%" stopColor={t.c2} stopOpacity="0.08" />
          <stop offset="100%" stopColor="#02040a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`art-l-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={t.c1} />
          <stop offset="100%" stopColor={t.c2} />
        </linearGradient>
      </defs>

      <rect width="640" height="340" fill="#050914" />
      <circle cx="320" cy="170" r="220" fill={`url(#art-g-${variant})`} />
      <circle cx="320" cy="170" r="112" stroke={t.c1} strokeOpacity="0.16" strokeDasharray="4 8" />
      <circle cx="320" cy="170" r="168" stroke={t.c2} strokeOpacity="0.1" />

      <path
        d="M110 170 C190 170, 215 92, 320 92 C425 92, 450 170, 530 170"
        stroke={`url(#art-l-${variant})`}
        strokeWidth="2"
        strokeDasharray="8 7"
        className="animate-flow-stroke"
      />
      <path
        d="M110 170 C190 170, 215 248, 320 248 C425 248, 450 170, 530 170"
        stroke={t.c2}
        strokeWidth="1.5"
        strokeOpacity="0.55"
      />

      {[
        { x: 110, y: 170, label: t.nodes[0], color: t.c1 },
        { x: 320, y: 92, label: t.nodes[1], color: t.c2 },
        { x: 320, y: 248, label: t.nodes[2], color: t.c1 },
        { x: 530, y: 170, label: t.nodes[3], color: t.c2 },
      ].map((node) => (
        <g key={node.label}>
          <circle cx={node.x} cy={node.y} r="7" fill={node.color} />
          <circle cx={node.x} cy={node.y} r="18" fill={node.color} fillOpacity="0.16" />
          <text
            x={node.x}
            y={node.y + (node.y === 92 ? -24 : 34)}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13"
            fontFamily="monospace"
            letterSpacing="1"
          >
            {node.label.toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * Alternating full-width editorial showcase rows — magazine / keynote rhythm.
 */
export function ProjectsSection({ projects }: { projects: ProjectsConfig }) {
  return (
    <section
      id="projects"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            eyebrow="Projects & Demos"
            title="What You Could Build"
            description={projects.note}
            badge={projects.isSampleIdeas ? "Sample Ideas" : undefined}
          />
        </Reveal>

        <div className="mt-16 divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
          {projects.items.map((project, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <Reveal key={project.id}>
                <article className="grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-14 lg:py-16">
                  <div
                    className={cn(
                      "overflow-hidden bg-[#050914] lg:col-span-7",
                      reversed && "lg:order-2",
                    )}
                  >
                    <SmartImage
                      publicId={project.imagePublicId}
                      alt={project.imageAlt}
                      width={640}
                      height={340}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="h-auto w-full"
                      fallback={<EditorialArtwork variant={project.localPlaceholder} />}
                    />
                  </div>

                  <div
                    className={cn(
                      "lg:col-span-5",
                      reversed && "lg:order-1",
                    )}
                  >
                    <span className="font-mono text-xs tracking-[0.22em] text-cyan-300/90">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
                      {project.title}
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-[var(--color-text-secondary)]">
                      {project.description}
                    </p>
                    <p className="mt-5 font-mono text-xs leading-relaxed text-[var(--color-text-muted)]">
                      {project.technologies.join("  ·  ")}
                    </p>

                    {project.demoUrl || project.repoUrl ? (
                      <div className="mt-7 flex flex-wrap gap-6 text-sm">
                        {project.demoUrl ? (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-underline min-h-11 font-medium text-cyan-300 hover:text-cyan-200"
                          >
                            Live Demo <ArrowUpRight className="h-4 w-4" />
                          </a>
                        ) : null}
                        {project.repoUrl ? (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-underline min-h-11 font-medium text-slate-200 hover:text-white"
                          >
                            Repository <ArrowUpRight className="h-4 w-4" />
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
