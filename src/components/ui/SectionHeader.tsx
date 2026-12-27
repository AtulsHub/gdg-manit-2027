import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  badge?: string;
  align?: "left" | "center";
  className?: string;
}

/**
 * Restrained editorial section header — typography & spacing carry the hierarchy.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  badge,
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex flex-wrap items-center gap-3",
          align === "center" && "justify-center",
        )}
      >
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.26em] text-[#8ab4f8]">
          <span className="inline-flex gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC05]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
          </span>
          {eyebrow}
        </span>
        {badge ? (
          <>
            <span className="h-3 w-px bg-slate-700" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-200/90">
              {badge}
            </span>
          </>
        ) : null}
      </div>
      <h2 className="mt-4 text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--color-text-primary)] sm:text-4xl lg:text-[3.1rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-[17px]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
