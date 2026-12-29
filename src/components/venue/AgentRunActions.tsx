"use client";

import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";

export const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=23.216644,77.409330";

interface AgentRunActionsProps {
  venueName: string;
  venueAddress: string;
  dateTimeLabel: string;
  directionsUrl: string;
  coordinates: {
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
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link
        href="/agent-run"
        className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111210] bg-[#1A4BFF] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F6F3EC] transition-colors hover:bg-[#111210]"
      >
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        Run the agent
      </Link>

      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="link-sweep min-h-11 px-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#111210]"
      >
        Get directions
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}
