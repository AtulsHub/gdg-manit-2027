"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import {
  ArrowUpRight,
  Car,
  Compass,
  Footprints,
  LocateFixed,
  Navigation,
  Search,
  X,
} from "lucide-react";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { GeoJSONSource, LngLatBoundsLike, Map as MapLibreMap, Marker } from "maplibre-gl";

const OPENFREEMAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const ROUTE_SOURCE_ID = "genx-route-source";
const ROUTE_LAYER_ID = "genx-route-layer";
const ROUTE_DRAW_DURATION_MS = 1800;
const CAMERA_DURATION_MS = 1200;
const OVERLAY_ENTER_MS = 300;
const MAX_DISTANCE_KM = 25;

type TravelMode = "walk" | "drive";

interface RouteSummary {
  mode: TravelMode;
  distanceMeters: number;
  durationSeconds: number;
  coordinates: [number, number][];
}

interface FindYourWayModalProps {
  venueName: string;
  venueAddress: string;
  dateTimeLabel: string;
  directionsUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  onClose: () => void;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) {
    return `${mins} min`;
  }
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hours} hr` : `${hours} hr ${rem} min`;
}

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

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildRouteGradient(progress: number): [
  "interpolate",
  ["linear"],
  ["line-progress"],
  ...Array<number | string>,
] {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) {
    return [
      "interpolate",
      ["linear"],
      ["line-progress"],
      0,
      "#1A4BFF",
      1,
      "#1A4BFF",
    ];
  }
  if (clamped <= 0) {
    return [
      "interpolate",
      ["linear"],
      ["line-progress"],
      0,
      "rgba(26, 75, 255, 0)",
      1,
      "rgba(26, 75, 255, 0)",
    ];
  }
  const fadeEnd = Math.min(1, clamped + 0.001);
  return [
    "interpolate",
    ["linear"],
    ["line-progress"],
    0,
    "#1A4BFF",
    clamped,
    "#1A4BFF",
    fadeEnd,
    "rgba(26, 75, 255, 0)",
    1,
    "rgba(26, 75, 255, 0)",
  ];
}

export function FindYourWayModal({
  venueName,
  venueAddress,
  dateTimeLabel,
  directionsUrl,
  coordinates,
  onClose,
}: FindYourWayModalProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const mapLibreModuleRef = useRef<typeof import("maplibre-gl") | null>(null);
  const userMarkerRef = useRef<Marker | null>(null);
  const navMarkerRef = useRef<Marker | null>(null);
  const venuePulseRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const navRafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const [mapState, setMapState] = useState<"loading" | "ready" | "error">("loading");
  const [mapErrorMessage, setMapErrorMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<TravelMode>("walk");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [routing, setRouting] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [manualAddress, setManualAddress] = useState("");
  const [matchedOriginLabel, setMatchedOriginLabel] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showPinPulse, setShowPinPulse] = useState(false);
  const [mascotVisible, setMascotVisible] = useState(false);
  const [mascotWave, setMascotWave] = useState(false);
  const [mascotLine, setMascotLine] = useState("Let's find our way!");

  const cancelAnimations = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (navRafRef.current !== null) {
      cancelAnimationFrame(navRafRef.current);
      navRafRef.current = null;
    }
    setIsNavigating(false);
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      if (mountedRef.current) {
        fn();
      }
    }, ms);
    timersRef.current.push(id);
  }, []);

  const triggerPinPulseAndMascot = useCallback(
    (line: string, skipDelay: boolean) => {
      const reduced = prefersReducedMotion();
      setMascotLine(line);
      if (reduced || skipDelay) {
        setShowPinPulse(false);
        setMascotVisible(true);
        setMascotWave(false);
        return;
      }

      setShowPinPulse(false);
      // Force pulse class restart cleanly on next frame.
      requestAnimationFrame(() => {
        if (!mountedRef.current) return;
        setShowPinPulse(true);
      });

      scheduleTimer(() => {
        setMascotVisible(true);
        setMascotWave(true);
      }, 320);
    },
    [scheduleTimer],
  );

  const handleClose = useCallback(() => {
    cancelAnimations();
    onClose();
  }, [cancelAnimations, onClose]);

  const clearRouteFromMap = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    navMarkerRef.current?.remove();
    navMarkerRef.current = null;
    if (map.getLayer(ROUTE_LAYER_ID)) {
      map.removeLayer(ROUTE_LAYER_ID);
    }
    if (map.getSource(ROUTE_SOURCE_ID)) {
      map.removeSource(ROUTE_SOURCE_ID);
    }
  }, []);

  const recenterToVenue = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (navRafRef.current !== null) {
      cancelAnimationFrame(navRafRef.current);
      navRafRef.current = null;
      setIsNavigating(false);
    }
    const reduced = prefersReducedMotion();
    map.flyTo({
      center: [coordinates.lng, coordinates.lat],
      zoom: 16,
      bearing: 0,
      pitch: 0,
      duration: reduced ? 0 : CAMERA_DURATION_MS,
      essential: true,
    });
  }, [coordinates.lat, coordinates.lng]);

  const handleToggleAnimatedNavigation = useCallback(() => {
    const map = mapRef.current;
    const maplibre = mapLibreModuleRef.current;
    if (!map || !maplibre || !routeSummary || routeSummary.coordinates.length < 2) return;

    // Stop if already running.
    if (navRafRef.current !== null) {
      cancelAnimationFrame(navRafRef.current);
      navRafRef.current = null;
      setIsNavigating(false);
      map.easeTo({ bearing: 0, pitch: 0, duration: 500 });
      return;
    }

    // Ensure full route line is visible while previewing navigation.
    if (map.getLayer(ROUTE_LAYER_ID)) {
      map.setPaintProperty(ROUTE_LAYER_ID, "line-gradient", buildRouteGradient(1));
    }

    const coords = routeSummary.coordinates;
    const firstCoord = coords[0];
    const lastCoord = coords[coords.length - 1];
    if (!firstCoord || !lastCoord) return;

    const cumLengths: number[] = [0];
    let totalLength = 0;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      if (!prev || !curr) continue;
      totalLength += haversineKm(prev[1], prev[0], curr[1], curr[0]);
      cumLengths.push(totalLength);
    }
    if (totalLength <= 0) return;

    const getPointAtDistance = (dist: number): { lng: number; lat: number; bearing: number } => {
      const target = Math.max(0, Math.min(totalLength, dist));
      let seg = 0;
      while (
        seg < cumLengths.length - 2 &&
        (cumLengths[seg + 1] ?? totalLength) < target
      ) {
        seg++;
      }
      const startDist = cumLengths[seg] ?? 0;
      const endDist = cumLengths[seg + 1] ?? totalLength;
      const segLen = endDist - startDist;
      const frac = segLen > 0 ? (target - startDist) / segLen : 0;
      const p1 = coords[seg] ?? firstCoord;
      const p2 = coords[seg + 1] ?? lastCoord;
      const [lng1, lat1] = p1;
      const [lng2, lat2] = p2;
      const lng = lng1 + (lng2 - lng1) * frac;
      const lat = lat1 + (lat2 - lat1) * frac;
      const dLng = lng2 - lng1;
      const dLat = lat2 - lat1;
      const bearing = ((Math.atan2(dLng, dLat) * 180) / Math.PI + 360) % 360;
      return { lng, lat, bearing };
    };

    if (!navMarkerRef.current) {
      const el = document.createElement("div");
      el.className =
        "h-5 w-5 rounded-full border-[3px] border-[#111210] bg-[#FFD000] shadow-[0_0_0_6px_rgba(26,75,255,0.35)]";
      el.setAttribute("aria-label", "Navigation marker");
      navMarkerRef.current = new maplibre.Marker({ element: el, anchor: "center" })
        .setLngLat(firstCoord)
        .addTo(map);
    } else {
      navMarkerRef.current.setLngLat(firstCoord);
    }

    const reduced = prefersReducedMotion();
    if (reduced) {
      navMarkerRef.current.setLngLat(lastCoord);
      map.jumpTo({ center: lastCoord, zoom: 16.5, bearing: 0, pitch: 0 });
      triggerPinPulseAndMascot("Route ready. See you there!", true);
      return;
    }

    setIsNavigating(true);
    setMascotVisible(true);
    setMascotLine("Follow the blue line!");

    map.flyTo({
      center: firstCoord,
      zoom: 16.2,
      pitch: 32,
      duration: 650,
      essential: true,
    });

    const NAV_DURATION_MS = 6000;
    const startDelayTimer = window.setTimeout(() => {
      if (!mountedRef.current || !mapRef.current) return;
      const startTime = performance.now();

      const tick = (now: number) => {
        if (!mountedRef.current || !mapRef.current || !navMarkerRef.current) return;
        const t = Math.min(1, (now - startTime) / NAV_DURATION_MS);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const point = getPointAtDistance(totalLength * eased);
        navMarkerRef.current.setLngLat([point.lng, point.lat]);
        mapRef.current.jumpTo({
          center: [point.lng, point.lat],
          zoom: 16.2,
          pitch: 32,
          bearing: point.bearing,
        });

        if (t < 1) {
          navRafRef.current = requestAnimationFrame(tick);
        } else {
          navRafRef.current = null;
          setIsNavigating(false);
          mapRef.current.easeTo({
            center: [coordinates.lng, coordinates.lat],
            zoom: 16.5,
            pitch: 0,
            bearing: 0,
            duration: 650,
          });
          triggerPinPulseAndMascot("Route ready. See you there!", false);
        }
      };

      navRafRef.current = requestAnimationFrame(tick);
    }, 680);

    timersRef.current.push(startDelayTimer);
  }, [coordinates.lat, coordinates.lng, routeSummary, triggerPinPulseAndMascot]);

  const drawRouteWithAnimation = useCallback(
    (route: RouteSummary, origin: { lat: number; lng: number }) => {
      const map = mapRef.current;
      const maplibre = mapLibreModuleRef.current;
      if (!map || !maplibre) return;

      cancelAnimations();
      clearRouteFromMap();

      const reduced = prefersReducedMotion();

      const featureCollection = {
        type: "FeatureCollection" as const,
        features: [
          {
            type: "Feature" as const,
            properties: {},
            geometry: {
              type: "LineString" as const,
              coordinates: route.coordinates,
            },
          },
        ],
      };

      map.addSource(ROUTE_SOURCE_ID, {
        type: "geojson",
        lineMetrics: true,
        data: featureCollection,
      });

      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-width": 5,
          "line-color": "#1A4BFF",
          "line-gradient": buildRouteGradient(reduced ? 1 : 0),
        },
      });

      // Keep user marker updated.
      if (userMarkerRef.current) {
        userMarkerRef.current.setLngLat([origin.lng, origin.lat]);
      } else {
        const el = document.createElement("div");
        el.className = "h-4 w-4 rounded-full border-2 border-[#F6F3EC] bg-[#111210] shadow-md";
        el.setAttribute("aria-label", "Your location");
        userMarkerRef.current = new maplibre.Marker({ element: el })
          .setLngLat([origin.lng, origin.lat])
          .addTo(map);
      }

      // Compute bounds covering the entire route.
      let minLng = origin.lng;
      let maxLng = origin.lng;
      let minLat = origin.lat;
      let maxLat = origin.lat;
      for (const [lng, lat] of route.coordinates) {
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }

      const bounds: LngLatBoundsLike = [
        [minLng, minLat],
        [maxLng, maxLat],
      ];

      const isMobile = window.innerWidth < 768;
      map.fitBounds(bounds, {
        padding: isMobile
          ? { top: 80, right: 48, bottom: 260, left: 48 }
          : { top: 80, right: 120, bottom: 96, left: 380 },
        duration: reduced ? 0 : CAMERA_DURATION_MS,
        maxZoom: 16.5,
      });

      if (reduced) {
        if (map.getLayer(ROUTE_LAYER_ID)) {
          map.setPaintProperty(ROUTE_LAYER_ID, "line-gradient", buildRouteGradient(1));
        }
        triggerPinPulseAndMascot("Route ready. See you there!", true);
        return;
      }

      // Phase 4c: draw route line in Cobalt (#1A4BFF) after camera settles.
      scheduleTimer(() => {
        const start = performance.now();
        const step = (now: number) => {
          if (!mountedRef.current || !mapRef.current) return;
          const elapsed = now - start;
          const linearT = Math.min(1, elapsed / ROUTE_DRAW_DURATION_MS);
          // Smooth ease-out curve.
          const eased = 1 - Math.pow(1 - linearT, 3);
          if (mapRef.current.getLayer(ROUTE_LAYER_ID)) {
            mapRef.current.setPaintProperty(
              ROUTE_LAYER_ID,
              "line-gradient",
              buildRouteGradient(eased),
            );
          }
          if (linearT < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            rafRef.current = null;
            // Phase 4d & 4e: venue pin pulses once, then mascot bubble fades in.
            triggerPinPulseAndMascot("Route ready. See you there!", false);
          }
        };
        rafRef.current = requestAnimationFrame(step);
      }, CAMERA_DURATION_MS);
    },
    [cancelAnimations, clearRouteFromMap, scheduleTimer, triggerPinPulseAndMascot],
  );

  const fetchRoute = useCallback(
    async (origin: { lat: number; lng: number }, travelMode: TravelMode) => {
      setRouting(true);
      setStatusMessage(null);

      const straightKm = haversineKm(
        origin.lat,
        origin.lng,
        coordinates.lat,
        coordinates.lng,
      );
      if (straightKm > MAX_DISTANCE_KM) {
        clearRouteFromMap();
        setRouteSummary(null);
        setRouting(false);
        setStatusMessage(
          "You appear to be more than 25 km away. Open Google Maps for directions.",
        );
        recenterToVenue();
        return;
      }

      if (!navigator.onLine) {
        clearRouteFromMap();
        setRouteSummary(null);
        setRouting(false);
        setStatusMessage(
          "You appear to be offline. Use the address above or open Google Maps once connected.",
        );
        return;
      }

      try {
        const response = await fetch("/api/directions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from: origin, mode: travelMode }),
        });

        const data = (await response.json()) as {
          ok: boolean;
          reason?: string;
          message?: string;
          distanceMeters?: number;
          durationSeconds?: number;
          geometry?: {
            type: "LineString";
            coordinates: [number, number][];
          };
        };

        if (!mountedRef.current) return;

        if (!data.ok || !data.geometry || data.geometry.coordinates.length < 2) {
          clearRouteFromMap();
          setRouteSummary(null);
          setStatusMessage(
            data.message ??
              "Could not calculate a route right now. Open Google Maps instead.",
          );
          recenterToVenue();
          return;
        }

        const nextRoute: RouteSummary = {
          mode: travelMode,
          distanceMeters: data.distanceMeters ?? 0,
          durationSeconds: data.durationSeconds ?? 0,
          coordinates: data.geometry.coordinates,
        };
        setRouteSummary(nextRoute);
        drawRouteWithAnimation(nextRoute, origin);
      } catch {
        if (!mountedRef.current) return;
        clearRouteFromMap();
        setRouteSummary(null);
        setStatusMessage(
          "Routing service is unavailable right now. Open Google Maps instead.",
        );
        recenterToVenue();
      } finally {
        if (mountedRef.current) {
          setRouting(false);
        }
      }
    },
    [clearRouteFromMap, coordinates.lat, coordinates.lng, drawRouteWithAnimation, recenterToVenue],
  );

  const handleUseMyLocation = useCallback(() => {
    setStatusMessage(null);
    if (!("geolocation" in navigator)) {
      setStatusMessage(
        "Location is not available on this device. Open Google Maps for directions.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!mountedRef.current) return;
        const origin = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setLocating(false);
        setMatchedOriginLabel("Your current location");
        setUserCoords(origin);
        void fetchRoute(origin, mode);
      },
      (error) => {
        if (!mountedRef.current) return;
        setLocating(false);
        clearRouteFromMap();
        setRouteSummary(null);
        if (error.code === error.PERMISSION_DENIED) {
          setStatusMessage(
            "Location permission was denied. Showing the venue pin — open Google Maps for directions.",
          );
        } else {
          setStatusMessage(
            "Could not get your location right now. Showing the venue pin instead.",
          );
        }
        recenterToVenue();
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 60_000,
      },
    );
  }, [clearRouteFromMap, fetchRoute, mode, recenterToVenue]);

  const handleModeChange = useCallback(
    (nextMode: TravelMode) => {
      setMode(nextMode);
      if (userCoords && mapState === "ready") {
        void fetchRoute(userCoords, nextMode);
      }
    },
    [fetchRoute, mapState, userCoords],
  );

  const handleManualAddressSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = manualAddress.trim();
      if (trimmed.length < 3) {
        setStatusMessage("Enter at least 3 characters for the starting address.");
        return;
      }

      if (!navigator.onLine) {
        setStatusMessage(
          "You appear to be offline. Open Google Maps once connected.",
        );
        return;
      }

      setGeocoding(true);
      setStatusMessage(null);

      try {
        const response = await fetch("/api/geocode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: trimmed }),
        });

        const data = (await response.json()) as {
          ok: boolean;
          lat?: number;
          lng?: number;
          label?: string;
          message?: string;
        };

        if (!mountedRef.current) return;

        if (!data.ok || typeof data.lat !== "number" || typeof data.lng !== "number") {
          setStatusMessage(
            data.message ??
              "Could not find that address. Try adding Bhopal or a nearby area name.",
          );
          return;
        }

        const origin = { lat: data.lat, lng: data.lng };
        setMatchedOriginLabel(data.label ?? trimmed);
        setUserCoords(origin);

        // Always drop/update origin pin even if routing key isn't configured yet.
        const map = mapRef.current;
        const maplibre = mapLibreModuleRef.current;
        if (map && maplibre) {
          if (userMarkerRef.current) {
            userMarkerRef.current.setLngLat([origin.lng, origin.lat]);
          } else {
            const el = document.createElement("div");
            el.className =
              "h-4 w-4 rounded-full border-2 border-[#F6F3EC] bg-[#111210] shadow-md";
            el.setAttribute("aria-label", data.label ?? "Starting location");
            userMarkerRef.current = new maplibre.Marker({ element: el })
              .setLngLat([origin.lng, origin.lat])
              .addTo(map);
          }
        }

        await fetchRoute(origin, mode);
      } catch {
        if (!mountedRef.current) return;
        setStatusMessage(
          "Address search is unavailable right now. Try again or use Google Maps.",
        );
      } finally {
        if (mountedRef.current) {
          setGeocoding(false);
        }
      }
    },
    [fetchRoute, manualAddress, mode],
  );

  // Body scroll lock + Escape key + initial focus.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleClose]);

  // Initialize MapLibre GL JS map once after modal mounts.
  useEffect(() => {
    mountedRef.current = true;

    if (!navigator.onLine) {
      setMapState("error");
      setMapErrorMessage(
        "You appear to be offline. Here is the venue address, or open Google Maps once connected.",
      );
      setMascotVisible(true);
      return;
    }

    const container = mapContainerRef.current;
    if (!container) return;

    let disposed = false;

    async function initMap() {
      try {
        const maplibre = await import("maplibre-gl");
        if (disposed || !mapContainerRef.current) return;
        mapLibreModuleRef.current = maplibre;

        // Serve the self-contained MapLibre v6 worker from /public so both
        // Next.js Turbopack dev and production builds load it reliably.
        maplibre.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

        const reduced = prefersReducedMotion();
        const map = new maplibre.Map({
          container: mapContainerRef.current,
          style: OPENFREEMAP_STYLE_URL,
          center: [coordinates.lng, coordinates.lat],
          zoom: reduced ? 16 : 13.4,
          attributionControl: false,
        });

        map.addControl(
          new maplibre.AttributionControl({
            compact: false,
          }),
          "bottom-right",
        );

        map.addControl(
          new maplibre.NavigationControl({
            showCompass: true,
            showZoom: true,
          }),
          "top-right",
        );

        // Custom venue pin marker with single pulse ring.
        const pinWrapper = document.createElement("div");
        pinWrapper.className = "relative flex items-center justify-center";
        pinWrapper.setAttribute("role", "img");
        pinWrapper.setAttribute("aria-label", venueName);

        const pulseRing = document.createElement("span");
        pulseRing.className =
          "pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border-2 border-[#1A4BFF] opacity-0";
        venuePulseRef.current = pulseRing;

        const pinDot = document.createElement("span");
        pinDot.className =
          "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#111210] bg-[#1A4BFF] shadow-[0_6px_18px_rgba(17,18,16,0.3)]";
        pinDot.innerHTML =
          '<span class="h-2.5 w-2.5 rounded-full bg-[#FFD000]"></span>';

        pinWrapper.appendChild(pulseRing);
        pinWrapper.appendChild(pinDot);

        new maplibre.Marker({ element: pinWrapper, anchor: "center" })
          .setLngLat([coordinates.lng, coordinates.lat])
          .addTo(map);

        mapRef.current = map;

        let markedReady = false;
        const markReady = () => {
          if (disposed || markedReady) return;
          markedReady = true;
          window.clearTimeout(errorTimeout);
          setMapState("ready");

          if (reduced) {
            map.jumpTo({
              center: [coordinates.lng, coordinates.lat],
              zoom: 16,
            });
            triggerPinPulseAndMascot("Let's find our way!", true);
            return;
          }

          // Phase 4a -> 4b: after overlay fade (~300ms), flyTo venue (~1.2s).
          scheduleTimer(() => {
            map.flyTo({
              center: [coordinates.lng, coordinates.lat],
              zoom: 16,
              duration: CAMERA_DURATION_MS,
              essential: true,
            });
            // Phase 4d -> 4e: single pulse + mascot speech bubble fade in.
            scheduleTimer(() => {
              triggerPinPulseAndMascot("Let's find our way!", false);
            }, CAMERA_DURATION_MS);
          }, OVERLAY_ENTER_MS);
        };

        const errorTimeout = window.setTimeout(() => {
          if (!disposed && !markedReady && !map.isStyleLoaded()) {
            setMapState("error");
            setMapErrorMessage(
              "The map could not load right now. Use the address below or open Google Maps.",
            );
          }
        }, 15_000);
        timersRef.current.push(errorTimeout);

        // Dismiss "Loading map..." as soon as the style is ready (don't wait for every tile).
        map.once("style.load", markReady);
        map.once("load", markReady);

        map.on("error", (event) => {
          if (disposed || markedReady) return;
          // Log to console for debugging without crashing the modal on transient tile errors.
          console.warn("[FindYourWay] map error:", event.error?.message ?? event);
        });
      } catch {
        if (!disposed) {
          setMapState("error");
          setMapErrorMessage(
            "Map could not be initialized on this browser. Open Google Maps instead.",
          );
        }
      }
    }

    void initMap();

    return () => {
      disposed = true;
      mountedRef.current = false;
      cancelAnimations();
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      navMarkerRef.current?.remove();
      navMarkerRef.current = null;
      venuePulseRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [
    cancelAnimations,
    coordinates.lat,
    coordinates.lng,
    scheduleTimer,
    triggerPinPulseAndMascot,
    venueName,
  ]);

  // Sync single pulse class onto the venue pin marker element.
  useEffect(() => {
    const pulseEl = venuePulseRef.current;
    if (!pulseEl) return;
    pulseEl.classList.remove("venue-pin-pulse");
    if (showPinPulse) {
      // Force reflow so a single pulse restarts cleanly.
      void pulseEl.offsetWidth;
      pulseEl.classList.add("venue-pin-pulse");
    }
  }, [showPinPulse]);

  // Clear route source helper type reference so lint never complains about unused import.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !routeSummary) return;
    const src = map.getSource(ROUTE_SOURCE_ID) as GeoJSONSource | undefined;
    if (!src) return;
  }, [routeSummary]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="find-your-way-title"
      className="map-overlay-enter fixed inset-0 z-[130] flex flex-col bg-[#ECE7DC] text-[#111210]"
    >
      {/* Top bar */}
      <header className="relative z-20 flex items-center justify-between gap-3 border-b-2 border-[#111210] bg-[#F6F3EC] px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#00A859]">
            Find your way
          </p>
          <h2
            id="find-your-way-title"
            className="truncate font-display text-lg font-bold tracking-tight sm:text-xl"
          >
            {venueName}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={recenterToVenue}
            disabled={mapState !== "ready"}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#111210] bg-[#F6F3EC] px-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#111210] transition-colors hover:bg-[#FFD000] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Recenter map on venue"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Recenter</span>
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border-2 border-[#111210] bg-[#111210] px-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6F3EC] transition-colors hover:bg-[#E6392E]"
            aria-label="Close map"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      </header>

      {/* Main map canvas + panels */}
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={mapContainerRef}
          className="h-full w-full"
          aria-label="Interactive map showing LRC Building, MANIT Bhopal"
        />

        {/* Loading indicator */}
        {mapState === "loading" ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#ECE7DC]/80">
            <div className="border-2 border-[#111210] bg-[#F6F3EC] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em]">
              Loading map...
            </div>
          </div>
        ) : null}

        {/* Offline / Map load fallback */}
        {mapState === "error" ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#ECE7DC] p-5">
            <div className="w-full max-w-md border-2 border-[#111210] bg-[#F6F3EC] p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#E6392E]">
                Map unavailable
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold">{venueName}</h3>
              <p className="mt-1 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#E6392E]">
                Subject to approval
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#262924]">
                {mapErrorMessage ??
                  "The map could not load right now. Use the address below or open Google Maps."}
              </p>
              <p className="mt-3 border-t border-[#111210]/15 pt-3 text-sm font-medium text-[#111210]">
                {venueAddress}
              </p>
              <p className="mt-1.5 font-mono text-xs text-[#3A3D36]">
                {dateTimeLabel} · Hall not yet announced.
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 border-2 border-[#111210] bg-[#1A4BFF] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F6F3EC] transition-colors hover:bg-[#111210]"
              >
                Start navigation
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}

        {/* Info & Routing panel — left rail on desktop, bottom card on mobile */}
        {mapState !== "error" ? (
          <aside className="absolute bottom-3 left-3 right-3 z-20 max-h-[42dvh] overflow-y-auto border-2 border-[#111210] bg-[#F6F3EC]/95 p-4 backdrop-blur-sm md:bottom-auto md:left-4 md:right-auto md:top-4 md:max-h-[calc(100%-2rem)] md:w-[336px] md:p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#E6392E]">
              Subject to approval
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#262924] sm:text-sm">
              {venueAddress}
            </p>
            <p className="mt-2 font-mono text-[11px] font-semibold text-[#3A3D36]">
              {dateTimeLabel}
            </p>
            <p className="mt-0.5 text-xs text-[#3A3D36]">Hall not yet announced.</p>
            <p className="mt-1 font-mono text-[10px] text-[#5C6056]">
              {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
            </p>

            {/* Walk / Drive toggle */}
            <div className="mt-3 flex border border-[#111210]" role="group" aria-label="Travel mode">
              <button
                type="button"
                onClick={() => handleModeChange("walk")}
                aria-pressed={mode === "walk"}
                className={`flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
                  mode === "walk"
                    ? "bg-[#111210] text-[#FFD000]"
                    : "bg-[#F6F3EC] text-[#111210] hover:bg-[#ECE7DC]"
                }`}
              >
                <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                Walk
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("drive")}
                aria-pressed={mode === "drive"}
                className={`flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 border-l border-[#111210] font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
                  mode === "drive"
                    ? "bg-[#111210] text-[#FFD000]"
                    : "bg-[#F6F3EC] text-[#111210] hover:bg-[#ECE7DC]"
                }`}
              >
                <Car className="h-3.5 w-3.5" aria-hidden="true" />
                Drive
              </button>
            </div>

            {/* Use my location & Start navigation actions */}
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2 md:grid-cols-1">
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locating || routing || geocoding || mapState !== "ready"}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 border-2 border-[#111210] bg-[#1A4BFF] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6F3EC] transition-colors hover:bg-[#111210] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                {locating
                  ? "Finding location..."
                  : routing
                    ? "Finding route..."
                    : "Use my location"}
              </button>

              {routeSummary ? (
                <button
                  type="button"
                  onClick={handleToggleAnimatedNavigation}
                  disabled={mapState !== "ready"}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 border border-[#111210] bg-[#FFD000] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#111210] transition-colors hover:bg-[#111210] hover:text-[#FFD000] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  {isNavigating ? "Stop preview" : "Start navigation"}
                </button>
              ) : (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 border border-[#111210] bg-[#FFD000] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#111210] transition-colors hover:bg-[#111210] hover:text-[#FFD000]"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  Start navigation
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            {/* Manual starting address */}
            <form onSubmit={handleManualAddressSubmit} className="mt-3">
              <label
                htmlFor="manual-start-address"
                className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#3A3D36]"
              >
                Or enter starting address
              </label>
              <div className="mt-1.5 flex">
                <input
                  id="manual-start-address"
                  type="text"
                  value={manualAddress}
                  onChange={(e) => setManualAddress(e.target.value)}
                  placeholder="e.g. Bhopal Junction, MP Nagar"
                  disabled={geocoding || routing || mapState !== "ready"}
                  className="min-h-10 w-full min-w-0 border border-[#111210] bg-white px-2.5 text-xs text-[#111210] placeholder:text-[#767A70] focus:outline-none focus:ring-2 focus:ring-[#1A4BFF] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={geocoding || routing || mapState !== "ready"}
                  aria-label="Search starting address"
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center border border-l-0 border-[#111210] bg-[#111210] px-3 text-[#F6F3EC] transition-colors hover:bg-[#1A4BFF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {matchedOriginLabel ? (
                <p className="mt-1 truncate text-[11px] text-[#3A3D36]" title={matchedOriginLabel}>
                  From: {matchedOriginLabel}
                </p>
              ) : null}
            </form>

            {/* Route summary (from OpenRouteService) */}
            {routeSummary ? (
              <div
                aria-live="polite"
                className="mt-3 border-t border-[#111210]/15 pt-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#1A4BFF]">
                    {routeSummary.mode === "walk" ? "Walking route" : "Driving route"}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#111210]">
                    {formatDistance(routeSummary.distanceMeters)} ·{" "}
                    {formatDuration(routeSummary.durationSeconds)}
                  </span>
                </div>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-sweep mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#3A3D36] hover:text-[#1A4BFF]"
                >
                  Open in Google Maps
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            ) : null}

            {/* Status / fallback message */}
            {statusMessage ? (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 border-l-2 border-[#E6392E] pl-2.5 text-xs leading-relaxed text-[#262924]"
              >
                {statusMessage}
              </p>
            ) : null}
          </aside>
        ) : null}

        {/* Corner Mascot Guide — never covers text, controls, or route */}
        {mascotVisible && mapState !== "error" ? (
          <div className="pointer-events-none absolute right-3 top-28 z-10 hidden flex-col items-end gap-1.5 md:bottom-9 md:right-4 md:top-auto md:flex">
            <div className="map-bubble-enter max-w-[190px] border-2 border-[#111210] bg-[#111210] px-3 py-1.5 text-xs font-semibold text-[#F6F3EC]">
              {mascotLine}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot/gdg-mascot.png?v=2"
              alt="GDG workshop mascot guide"
              width={64}
              height={64}
              className={`h-16 w-16 select-none object-contain ${mascotWave ? "map-mascot-wave" : ""}`}
            />
          </div>
        ) : null}

        {/* Compact mobile mascot badge positioned cleanly in top-left clear of info card and top-right map controls */}
        {mascotVisible && mapState !== "error" ? (
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 md:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot/gdg-mascot.png?v=2"
              alt="GDG workshop mascot guide"
              width={44}
              height={44}
              className={`h-11 w-11 shrink-0 select-none object-contain ${mascotWave ? "map-mascot-wave" : ""}`}
            />
            <div className="map-bubble-enter max-w-[168px] border border-[#111210] bg-[#111210] px-2.5 py-1 text-[11px] font-semibold leading-tight text-[#F6F3EC]">
              {mascotLine}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
