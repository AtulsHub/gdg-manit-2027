"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight, Play } from "lucide-react";
import { useCallback, useRef, useState } from "react";

const AgentRunModal = dynamic(
  () => import("./AgentRunModal").then((mod) => mod.AgentRunModal),
  { ssr: false },
);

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

export function AgentRunActions({
  venueName,
  venueAddress,
  dateTimeLabel,
  directionsUrl,
  coordinates,
  mainGateCoordinates = null,
}: AgentRunActionsProps) {
  const [open, setOpen] = useState(false);
  const [originRect, setOriginRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const handleOpen = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setOriginRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setOriginRect(null);
    }
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          ref={triggerRef}
          type="button"
          onClick={handleOpen}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 border-2 border-[#111210] bg-[#1A4BFF] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F6F3EC] transition-colors hover:bg-[#111210]"
        >
          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          Run the agent
        </button>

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

      {open ? (
        <AgentRunModal
          venueName={venueName}
          venueAddress={venueAddress}
          dateTimeLabel={dateTimeLabel}
          directionsUrl={directionsUrl}
          coordinates={coordinates}
          mainGateCoordinates={mainGateCoordinates}
          originRect={originRect}
          onClose={handleClose}
        />
      ) : null}
    </>
  );
}
