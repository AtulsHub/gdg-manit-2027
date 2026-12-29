"use client";

import { ArrowUpRight, CalendarPlus, Download } from "lucide-react";
import type { EventConfig } from "@/config/schema";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/date";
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

  const locationParts = [
    event.venue.name,
    event.venue.address,
    event.venue.city,
  ].filter(Boolean);
  const location = locationParts.length > 0 ? locationParts.join(", ") : null;
  const title = `${event.title} — ${event.communityName}`;

  const googleUrl = buildGoogleCalendarUrl({
    title,
    description: event.description,
    startDate: event.startDate,
    endDate: event.endDate,
    location,
  });

  const handleDownload = () => {
    const ics = buildIcsContent({
      title,
      description: event.description,
      startDate: event.startDate!,
      endDate: event.endDate,
      location,
    });

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "genx-2027.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={googleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex min-h-11 items-center gap-2 border-2 border-[#F6F3EC] bg-transparent px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#F6F3EC] transition hover:border-[#FFD000] hover:bg-[#FFD000] hover:text-[#111210]",
          className,
        )}
      >
        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        <span>Google Calendar</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>

      <button
        type="button"
        onClick={handleDownload}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 border border-[#F6F3EC]/45 bg-transparent px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#F6F3EC] transition hover:border-[#FFD000] hover:text-[#FFD000]",
          className,
        )}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>.ICS</span>
      </button>
    </div>
  );
}
