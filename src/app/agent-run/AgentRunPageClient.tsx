"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

const AgentRunModal = dynamic(
  () =>
    import("@/components/venue/AgentRunModal").then((mod) => mod.AgentRunModal),
  { ssr: false },
);

interface AgentRunPageClientProps {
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

export function AgentRunPageClient({
  venueName,
  venueAddress,
  dateTimeLabel,
  directionsUrl,
  coordinates,
  mainGateCoordinates = null,
}: AgentRunPageClientProps) {
  const router = useRouter();

  const handleClose = useCallback(() => {
    router.push("/#contact");
  }, [router]);

  return (
    <main className="min-h-[100dvh] bg-[#ECE7DC]">
      <AgentRunModal
        venueName={venueName}
        venueAddress={venueAddress}
        dateTimeLabel={dateTimeLabel}
        directionsUrl={directionsUrl}
        coordinates={coordinates}
        mainGateCoordinates={mainGateCoordinates}
        onClose={handleClose}
      />
    </main>
  );
}
