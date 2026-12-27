"use client";

import { CalendarPlus } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { buildIcsContent } from "@/lib/date";
import { cn } from "@/lib/cn";

export function AddToCalendarButton({
  event,
  className,
}: {
  event: EventConfig;
  className?: string;
}) {
  if (!event.startDate) {
    return null;
  }

  const handleDownload = () => {
    const locationParts = [
      event.venue.name,
      event.venue.address,
      event.venue.city,
    ].filter(Boolean);

    const ics = buildIcsContent({
      title: `${event.title} — ${event.communityName}`,
      description: event.description,
      startDate: event.startDate!,
      endDate: event.endDate,
      location: locationParts.length > 0 ? locationParts.join(", ") : null,
    });

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "gdg-agentic-ai-workshop.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-600/80 bg-slate-900/70 px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:border-cyan-400/60 hover:bg-slate-800/80",
        className,
      )}
    >
      <CalendarPlus className="h-4 w-4 text-cyan-300" aria-hidden="true" />
      <span>Add to Calendar (.ics)</span>
    </button>
  );
}
