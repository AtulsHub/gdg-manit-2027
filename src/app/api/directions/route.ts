import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VENUE_LAT = 23.216644;
const VENUE_LNG = 77.40933;
// Verified public road entry (used as honest fallback if driving-car cannot reach
// the interior campus island in OpenStreetMap — never draws a fake line inside).
const MAIN_GATE_LAT = 23.220933;
const MAIN_GATE_LNG = 77.404044;
const MAX_ROUTE_DISTANCE_KM = 25;
const ORS_TIMEOUT_MS = 10_000;

const requestSchema = z.object({
  from: z.object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
  }),
  mode: z.enum(["walk", "drive"]),
});

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, reason: "invalid_request", message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, reason: "invalid_request", message: "Invalid coordinates or travel mode." },
      { status: 400 },
    );
  }

  const { from, mode } = parsed.data;
  const straightDistanceKm = haversineKm(from.lat, from.lng, VENUE_LAT, VENUE_LNG);

  if (straightDistanceKm > MAX_ROUTE_DISTANCE_KM) {
    return NextResponse.json({
      ok: false,
      reason: "too_far",
      distanceKm: Math.round(straightDistanceKm * 10) / 10,
      message:
        "You appear to be more than 25 km away. Open Google Maps for full turn-by-turn directions.",
    });
  }

  const apiKey = process.env.ORS_API_KEY?.trim().replace(/^Bearer\s+/i, "");
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        reason: "missing_key",
        message: "Live routing is not configured yet. Use Google Maps for directions.",
      },
      { status: 503 },
    );
  }

  const profile = mode === "walk" ? "foot-walking" : "driving-car";
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ORS_TIMEOUT_MS);

  try {
    const callOrs = async (destLng: number, destLat: number) =>
      fetch(`https://api.heigit.org/openrouteservice/v2/directions/${profile}/geojson`, {
        method: "POST",
        headers: {
          Authorization: apiKey,
          "Content-Type": "application/json",
          Accept: "application/geo+json, application/json",
        },
        body: JSON.stringify({
          coordinates: [
            [from.lng, from.lat],
            [destLng, destLat],
          ],
          radiuses: mode === "drive" ? [1000, 1000] : [500, 500],
        }),
        signal: controller.signal,
        cache: "no-store",
      });

    let orsResponse = await callOrs(VENUE_LNG, VENUE_LAT);

    // If driving-car cannot connect to the interior campus road island (HTTP 404 / code 2009),
    // retry honestly to the verified public MANIT Main Gate without inventing an interior line.
    if (mode === "drive" && orsResponse.status === 404) {
      const gateDistKm = haversineKm(from.lat, from.lng, MAIN_GATE_LAT, MAIN_GATE_LNG);
      if (gateDistKm > 0.05) {
        console.warn(
          "[api/directions] Interior driving route unavailable (404); retrying to verified Main Gate.",
        );
        orsResponse = await callOrs(MAIN_GATE_LNG, MAIN_GATE_LAT);
      }
    }

    if (!orsResponse.ok) {
      const errText = await orsResponse.text().catch(() => "");
      console.error(
        `[api/directions] OpenRouteService HTTP ${orsResponse.status}:`,
        errText.slice(0, 240),
      );
      const userMessage =
        orsResponse.status === 401 || orsResponse.status === 403
          ? "Routing API key was rejected. Check ORS_API_KEY in .env.local."
          : orsResponse.status === 429
            ? "Routing rate limit reached. Try again in a minute or open Google Maps."
            : "Could not calculate a route right now. Try Google Maps instead.";
      return NextResponse.json(
        {
          ok: false,
          reason: "routing_failed",
          message: userMessage,
        },
        { status: 502 },
      );
    }

    const data = (await orsResponse.json()) as {
      features?: Array<{
        geometry?: {
          type?: string;
          coordinates?: unknown;
        };
        properties?: {
          summary?: {
            distance?: number;
            duration?: number;
          };
        };
      }>;
    };

    const feature = data.features?.[0];
    const coordinates = feature?.geometry?.coordinates;
    const distanceMeters = feature?.properties?.summary?.distance;
    const durationSeconds = feature?.properties?.summary?.duration;

    if (
      feature?.geometry?.type !== "LineString" ||
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      typeof distanceMeters !== "number" ||
      typeof durationSeconds !== "number"
    ) {
      return NextResponse.json(
        {
          ok: false,
          reason: "routing_failed",
          message: "Could not calculate a route right now. Try Google Maps instead.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      mode,
      distanceMeters,
      durationSeconds,
      geometry: {
        type: "LineString" as const,
        coordinates,
      },
    });
  } catch (error) {
    console.error(
      "[api/directions] fetch failed:",
      error instanceof Error ? error.message : String(error),
    );
    return NextResponse.json(
      {
        ok: false,
        reason: "routing_failed",
        message: "Routing service is unavailable right now. Try Google Maps instead.",
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
