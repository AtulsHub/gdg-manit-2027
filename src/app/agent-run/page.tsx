import type { Metadata } from "next";
import { eventConfig } from "@/config";
import { GOOGLE_MAPS_DIRECTIONS_URL } from "@/components/venue/AgentRunActions";
import { AgentRunPageClient } from "./AgentRunPageClient";

export const metadata: Metadata = {
  title: "The Agent Run — Venue Map",
  description: `Interactive animated walking route preview to ${eventConfig.venue.name ?? "LRC Building, MANIT Bhopal"} for ${eventConfig.title}.`,
};

export default function AgentRunPage() {
  const venueName = eventConfig.venue.name ?? "LRC Building, MANIT Bhopal";
  const venueAddress =
    eventConfig.venue.address ??
    "Energy Center Road, Maulana Azad National Institute of Technology, Bhopal, Madhya Pradesh 462003";
  const directionsUrl = eventConfig.venue.mapUrl ?? GOOGLE_MAPS_DIRECTIONS_URL;
  const coordinates = eventConfig.venue.coordinates ?? {
    lat: 23.216644,
    lng: 77.40933,
  };

  return (
    <AgentRunPageClient
      venueName={venueName}
      venueAddress={venueAddress}
      dateTimeLabel="16 January 2027, 12:00 PM to 4:00 PM IST"
      directionsUrl={directionsUrl}
      coordinates={coordinates}
      mainGateCoordinates={eventConfig.venue.mainGateCoordinates ?? null}
    />
  );
}
