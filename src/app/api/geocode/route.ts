import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VENUE_LAT = 23.216644;
const VENUE_LNG = 77.40933;
const TIMEOUT_MS = 8_000;

const requestSchema = z.object({
  query: z.string().trim().min(3, "Enter at least 3 characters.").max(180),
});

async function geocodeWithOrs(
  query: string,
  apiKey: string,
  signal: AbortSignal,
): Promise<{ lat: number; lng: number; label: string } | null> {
  const url = new URL("https://api.heigit.org/openrouteservice/geocode/search");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("text", query);
  url.searchParams.set("size", "1");
  url.searchParams.set("focus.point.lat", String(VENUE_LAT));
  url.searchParams.set("focus.point.lon", String(VENUE_LNG));
  url.searchParams.set("boundary.country", "IN");

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal,
    cache: "no-store",
  });
  if (!response.ok) return null;

  const data = (await response.json()) as {
    features?: Array<{
      geometry?: { coordinates?: [number, number] };
      properties?: { label?: string };
    }>;
  };
  const first = data.features?.[0];
  const coords = first?.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;

  return {
    lng: coords[0],
    lat: coords[1],
    label: first?.properties?.label ?? query,
  };
}

const PLUS_CODE_PREFIX_RE = /^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,}\s*,?\s*/i;

function buildFallbackQueries(raw: string): string[] {
  const candidates: string[] = [];
  const pushUnique = (value: string) => {
    const cleaned = value.trim().replace(/\s+/g, " ");
    if (cleaned.length >= 3 && !candidates.includes(cleaned)) {
      candidates.push(cleaned);
    }
  };

  pushUnique(raw);

  // Strip Google Maps Plus Codes (e.g. "6CC4+9JM, Rohit Nagar, ...") since OSM doesn't index them.
  const withoutPlusCode = raw.replace(PLUS_CODE_PREFIX_RE, "");
  pushUnique(withoutPlusCode);

  const parts = withoutPlusCode
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p.length >= 3 && !/^\d{5,6}$/.test(p));

  const hasBhopal = /\bbhopal\b/i.test(withoutPlusCode);

  if (parts.length >= 2) {
    // Try progressively broader combinations from the front.
    pushUnique(parts.slice(0, 2).join(", "));
    pushUnique(`${parts[0]}, Bhopal`);
    pushUnique(`${parts[1]}, Bhopal`);
  } else if (parts.length === 1 && !hasBhopal) {
    pushUnique(`${parts[0]}, Bhopal`);
  }

  // Cap retries so geocoding always stays fast.
  return candidates.slice(0, 5);
}

async function geocodeWithNominatim(
  query: string,
  signal: AbortSignal,
): Promise<{ lat: number; lng: number; label: string } | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "in");
  // Bias results toward Bhopal metro area without hard-excluding nearby towns.
  url.searchParams.set("viewbox", "77.25,23.38,77.58,23.08");
  url.searchParams.set("bounded", "0");
  url.searchParams.set("q", query);

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "GENX-2027-GDG-MANIT-VenueMap/1.0",
    },
    signal,
    cache: "no-store",
  });
  if (!response.ok) return null;

  const results = (await response.json()) as Array<{
    lat?: string;
    lon?: string;
    display_name?: string;
  }>;
  const first = results[0];
  const lat = Number(first?.lat);
  const lng = Number(first?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return {
    lat,
    lng,
    label: first?.display_name ?? query,
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please enter a starting address (at least 3 characters)." },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const query = parsed.data.query;
    const orsKey = process.env.ORS_API_KEY?.trim();

    let match: { lat: number; lng: number; label: string } | null = null;
    const queries = buildFallbackQueries(query);

    for (const candidate of queries) {
      if (orsKey) {
        match = await geocodeWithOrs(candidate, orsKey, controller.signal);
        if (match) break;
      }
      match = await geocodeWithNominatim(candidate, controller.signal);
      if (match) break;
    }

    if (!match) {
      return NextResponse.json(
        {
          ok: false,
          message: "Could not find that address. Try adding a landmark or city name (e.g. Bhopal).",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      lat: match.lat,
      lng: match.lng,
      label: match.label,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Address search is unavailable right now. Try again or use Google Maps.",
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
