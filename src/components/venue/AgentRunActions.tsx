"use client";

import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";

export const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=23.216644,77.409330";

interface AgentRunActionsProps {
  venueName?: string;
  venueAddress?: string;
  dateTimeLabel?: string;
  directionsUrl: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  mainGateCoordinates?: {
    lat: number;
    lng: number;
  } | null;
}

export function AgentRunActions({ directionsUrl }: AgentRunActionsProps) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-5">
      <Link
        href="/agent-run"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cyan-300 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
      >
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        Run the agent
      </Link>

      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="link-underline min-h-11 text-sm font-medium text-cyan-300 hover:text-cyan-200"
      >
        Get directions <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}
