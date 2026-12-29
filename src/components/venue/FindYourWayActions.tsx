"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight, MapPinned } from "lucide-react";
import { useCallback, useRef, useState } from "react";

const FindYourWayModal = dynamic(
  () => import("./FindYourWayModal").then((mod) => mod.FindYourWayModal),
  { ssr: false },
);

export const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=23.216644,77.409330";

interface FindYourWayActionsProps {
  venueName: string;
  venueAddress: string;
  dateTimeLabel: string;
  directionsUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export function FindYourWayActions({
  venueName,
  venueAddress,
  dateTimeLabel,
  directionsUrl,
  coordinates,
}: FindYourWayActionsProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const handleClose = useCallback(() => {
    setOpen(false);
    // Restore keyboard focus to the trigger button after closing.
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
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 border-2 border-[#111210] bg-[#1A4BFF] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F6F3EC] transition-colors hover:bg-[#111210]"
        >
          <MapPinned className="h-4 w-4" aria-hidden="true" />
          Find your way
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
        <FindYourWayModal
          venueName={venueName}
          venueAddress={venueAddress}
          dateTimeLabel={dateTimeLabel}
          directionsUrl={directionsUrl}
          coordinates={coordinates}
          onClose={handleClose}
        />
      ) : null}
    </>
  );
}
