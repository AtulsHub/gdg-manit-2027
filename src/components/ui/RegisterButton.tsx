"use client";

import { ArrowUpRight, Clock, Lock, Users } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { getDerivedRegistration } from "@/lib/registration";
import { cn } from "@/lib/cn";

interface RegisterButtonProps {
  event: Pick<
    EventConfig,
    "registrationStatus" | "registrationDeadline" | "unstopUrl"
  >;
  size?: "sm" | "md" | "lg";
  className?: string;
  showHelper?: boolean;
}

/**
 * Editorial, sharp-crafted registration CTA (no bloated pill soup).
 */
export function RegisterButton({
  event,
  size = "md",
  className,
  showHelper = false,
}: RegisterButtonProps) {
  const state = getDerivedRegistration(event);

  const sizeStyles = {
    sm: "min-h-10 px-4 py-2 text-xs tracking-wide uppercase",
    md: "min-h-11 px-6 py-2.5 text-sm",
    lg: "min-h-13 px-8 py-3.5 text-[15px]",
  }[size];

  if (state.canRegister && state.href) {
    return (
      <div className="inline-flex flex-col items-start gap-2">
        <a
          href={state.href}
          target="_blank"
          rel="noopener noreferrer"
          data-registration-status={state.effectiveStatus}
          className={cn(
            "group inline-flex items-center justify-center gap-2 rounded-full bg-[#f5f7fb] font-medium text-[#02040a] transition duration-200 hover:bg-white hover:shadow-[0_0_32px_-6px_rgba(96,165,250,0.65)]",
            sizeStyles,
            className,
          )}
        >
          <span>{state.label}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        {showHelper ? (
          <p className="text-xs text-[var(--color-text-muted)]">{state.helperText}</p>
        ) : null}
      </div>
    );
  }

  const Icon =
    state.effectiveStatus === "full"
      ? Users
      : state.effectiveStatus === "closed"
        ? Lock
        : Clock;

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        disabled
        aria-disabled="true"
        data-registration-status={state.effectiveStatus}
        className={cn(
          "inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full border border-slate-700/80 bg-white/[0.04] font-medium text-slate-200",
          sizeStyles,
          className,
        )}
      >
        <Icon className="h-3.5 w-3.5 text-cyan-300/80" aria-hidden="true" />
        <span>{state.label}</span>
      </button>
      {showHelper ? (
        <p className="text-xs text-[var(--color-text-muted)]">{state.helperText}</p>
      ) : null}
    </div>
  );
}
