import type { EventConfig } from "@/config/schema";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return "http://localhost:3000";
  }
}

/**
 * Generates schema.org Event JSON-LD strictly when required facts are confirmed.
 * Returns null when date or venue is unconfirmed so no fabricated structured data is emitted.
 */
export function buildEventJsonLd(event: EventConfig): Record<string, unknown> | null {
  if (!event.startDate || !event.venue.name) {
    return null;
  }

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.startDate,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    organizer: {
      "@type": "Organization",
      name: event.communityName,
      url: getSiteUrl(),
    },
    location: {
      "@type": "Place",
      name: event.venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.venue.address ?? undefined,
        addressLocality: event.venue.city ?? undefined,
        addressCountry: "IN",
      },
    },
  };

  if (event.endDate) {
    jsonLd.endDate = event.endDate;
  }

  if (event.registrationStatus === "open" && event.unstopUrl) {
    jsonLd.offers = {
      "@type": "Offer",
      url: event.unstopUrl,
      availability: "https://schema.org/InStock",
      price: event.fee?.toLowerCase().includes("free") ? "0" : undefined,
      priceCurrency: "INR",
    };
  }

  return jsonLd;
}
