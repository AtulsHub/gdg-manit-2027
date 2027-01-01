"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import along from "@turf/along";
import bearing from "@turf/bearing";
import { lineString, point } from "@turf/helpers";
import length from "@turf/length";
import gsap from "gsap";
import {
  ArrowUpRight,
  Compass,
  FastForward,
  LocateFixed,
  Pause,
  Play,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { type CSSProperties, type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { LngLatBoundsLike, Map as MapLibreMap, Marker } from "maplibre-gl";
import {
  create3DRobotController,
  type AgentRun3DRobotController,
} from "./agentRun3DLayer";
import { AgentWelcomeGuide } from "./AgentWelcomeGuide";
import {
  CAMPUS_CHECKPOINTS,
  type CampusCheckpoint,
} from "@/config/checkpoints";

const OPENFREEMAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const ROUTE_DASH_SOURCE_ID = "agent-run-dash-source";
const ROUTE_DASH_LAYER_ID = "agent-run-dash-layer";
const ROUTE_ACTIVE_SOURCE_ID = "agent-run-active-source";
const ROUTE_GLOW_LAYER_ID = "agent-run-glow-layer";
const ROUTE_LINE_LAYER_ID = "agent-run-line-layer";
const BUILDINGS_3D_LAYER_ID = "agent-run-buildings-3d";
const BUILDINGS_3D_BAND1_LAYER_ID = "agent-run-buildings-3d-band1";
const BUILDINGS_3D_BAND2_LAYER_ID = "agent-run-buildings-3d-band2";
const BUILDINGS_3D_ROOF_LAYER_ID = "agent-run-buildings-3d-roof";
const BUILDINGS_3D_HIGHLIGHT_LAYER_ID = "agent-run-buildings-3d-lrc";
const SATELLITE_SOURCE_ID = "agent-run-satellite-source";
const SATELLITE_LAYER_ID = "agent-run-satellite-layer";
const ESRI_SATELLITE_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const MAX_DISTANCE_KM = 25;
const CHECKPOINT_MATCH_METERS = 40;
const ACT_DURATION_SECONDS = 10;
const CHECKPOINT_PAUSE_SECONDS = 2;
const STOP_SHORT_THRESHOLD_METERS = 30;
const SPEED_OPTIONS = [1, 2, 4] as const;
const TASK_TEXT = "Get me to the LRC building.";

interface MatchedCheckpoint extends CampusCheckpoint {
  progress: number;
  distanceMeters: number;
}

const STAGES = [
  { id: "understand", label: "Understand" },
  { id: "plan", label: "Plan" },
  { id: "act", label: "Act" },
  { id: "check", label: "Check" },
] as const;

type StageId = (typeof STAGES)[number]["id"];
type TravelMode = "walk" | "drive";

interface Coordinates {
  lat: number;
  lng: number;
}

interface OriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface RouteData {
  mode: TravelMode;
  distanceMeters: number;
  durationSeconds: number;
  coordinates: [number, number][];
  endpointGapMeters: number;
}

interface AgentRunModalProps {
  venueName: string;
  venueAddress: string;
  dateTimeLabel: string;
  directionsUrl: string;
  coordinates: Coordinates;
  mainGateCoordinates?: Coordinates | null;
  originRect?: OriginRect | null;
  onClose: () => void;
}

const CONFETTI_PIECES: Array<{
  color: string;
  x: string;
  y: string;
  r: string;
  size: string;
  delay: string;
}> = [
  { color: "#1A4BFF", x: "-95px", y: "-78px", r: "340deg", size: "9px", delay: "0ms" },
  { color: "#FFD000", x: "-52px", y: "-105px", r: "-280deg", size: "8px", delay: "40ms" },
  { color: "#00A859", x: "18px", y: "-112px", r: "410deg", size: "9px", delay: "20ms" },
  { color: "#E6392E", x: "66px", y: "-92px", r: "-350deg", size: "8px", delay: "60ms" },
  { color: "#1A4BFF", x: "102px", y: "-58px", r: "290deg", size: "7px", delay: "30ms" },
  { color: "#FFD000", x: "-112px", y: "-26px", r: "-400deg", size: "8px", delay: "50ms" },
  { color: "#00A859", x: "110px", y: "-14px", r: "380deg", size: "8px", delay: "80ms" },
  { color: "#E6392E", x: "-84px", y: "34px", r: "-310deg", size: "9px", delay: "70ms" },
  { color: "#1A4BFF", x: "-26px", y: "-64px", r: "250deg", size: "7px", delay: "10ms" },
  { color: "#FFD000", x: "42px", y: "-62px", r: "-260deg", size: "7px", delay: "25ms" },
  { color: "#00A859", x: "-48px", y: "52px", r: "420deg", size: "8px", delay: "90ms" },
  { color: "#E6392E", x: "78px", y: "44px", r: "-370deg", size: "8px", delay: "55ms" },
  { color: "#1A4BFF", x: "52px", y: "66px", r: "320deg", size: "7px", delay: "100ms" },
  { color: "#FFD000", x: "-16px", y: "62px", r: "-290deg", size: "7px", delay: "65ms" },
  { color: "#00A859", x: "-106px", y: "10px", r: "360deg", size: "7px", delay: "45ms" },
  { color: "#E6392E", x: "94px", y: "18px", r: "-330deg", size: "7px", delay: "75ms" },
];

function formatDistance(meters: number): string {
  const safe = Math.max(0, meters);
  if (safe < 1000) {
    return `${Math.round(safe)} m`;
  }
  return `${(safe / 1000).toFixed(1)} km`;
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
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getMapPadding(compactSheet: boolean) {
  if (typeof window !== "undefined" && window.innerWidth < 768) {
    return {
      top: 86,
      right: 40,
      bottom: compactSheet ? 255 : 275,
      left: 40,
    };
  }
  return { top: 96, right: 90, bottom: 90, left: 380 };
}

function normalizeAngleDelta(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

function buildLineGradient(
  progress: number,
  color: string,
): ["interpolate", ["linear"], ["line-progress"], ...Array<number | string>] {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) {
    return ["interpolate", ["linear"], ["line-progress"], 0, color, 1, color];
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
  const tailWidth = Math.min(clamped, 0.08);
  const tailStart = Math.max(0, clamped - tailWidth);
  const fadeEnd = Math.min(1, clamped + 0.002);
  if (tailStart <= 0.002) {
    return [
      "interpolate",
      ["linear"],
      ["line-progress"],
      0,
      color,
      clamped,
      "#FFD000",
      fadeEnd,
      "rgba(26, 75, 255, 0)",
      1,
      "rgba(26, 75, 255, 0)",
    ];
  }
  return [
    "interpolate",
    ["linear"],
    ["line-progress"],
    0,
    color,
    tailStart,
    color,
    clamped,
    "#FFD000",
    fadeEnd,
    "rgba(26, 75, 255, 0)",
    1,
    "rgba(26, 75, 255, 0)",
  ];
}

function findMatchedCheckpoints(
  coords: [number, number][],
): MatchedCheckpoint[] {
  const verified = CAMPUS_CHECKPOINTS.filter((cp) => cp.verified);
  if (verified.length === 0 || coords.length < 2) return [];

  const cumMeters: number[] = [0];
  let totalMeters = 0;
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    if (!prev || !curr) {
      cumMeters.push(totalMeters);
      continue;
    }
    totalMeters += haversineKm(prev[1], prev[0], curr[1], curr[0]) * 1000;
    cumMeters.push(totalMeters);
  }
  if (totalMeters <= 0) return [];

  const matched: MatchedCheckpoint[] = [];
  for (const cp of verified) {
    let bestDist = Number.POSITIVE_INFINITY;
    let bestProg = 0;
    for (let i = 0; i < coords.length; i++) {
      const c = coords[i];
      if (!c) continue;
      const d = haversineKm(cp.lat, cp.lng, c[1], c[0]) * 1000;
      if (d < bestDist) {
        bestDist = d;
        bestProg = (cumMeters[i] ?? 0) / totalMeters;
      }
    }
    if (bestDist <= CHECKPOINT_MATCH_METERS) {
      matched.push({
        ...cp,
        progress: Math.max(0, Math.min(1, bestProg)),
        distanceMeters: Math.round(bestDist),
      });
    }
  }
  return matched.sort((a, b) => a.progress - b.progress);
}

export function AgentRunModal({
  venueName,
  venueAddress,
  dateTimeLabel,
  directionsUrl,
  coordinates,
  mainGateCoordinates = null,
  originRect = null,
  onClose,
}: AgentRunModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const mapLibreRef = useRef<typeof import("maplibre-gl") | null>(null);
  const originMarkerRef = useRef<Marker | null>(null);
  const routeEndMarkerRef = useRef<Marker | null>(null);
  const cometMarkerRef = useRef<Marker | null>(null);
  const mascotMarkerRef = useRef<Marker | null>(null);
  const mascotImgRef = useRef<HTMLImageElement | null>(null);
  const threeRobotRef = useRef<AgentRun3DRobotController | null>(null);
  const checkpointMarkersRef = useRef<Map<string, Marker>>(new Map());
  const checkpointElsRef = useRef<Map<string, HTMLElement>>(new Map());
  const venuePinInnerRef = useRef<HTMLDivElement | null>(null);
  const rippleOneRef = useRef<HTMLSpanElement | null>(null);
  const rippleTwoRef = useRef<HTMLSpanElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const followPausedRef = useRef(false);
  const smoothedBearingRef = useRef(0);
  const orbitBaseBearingRef = useRef(0);
  const activeZoomRef = useRef(17.6);
  const mountedRef = useRef(true);
  const errorTimerRef = useRef<number | null>(null);

  const [mapState, setMapState] = useState<"loading" | "ready" | "error">("loading");
  const [mapError, setMapError] = useState<string | null>(null);
  const mode: TravelMode = "walk";
  const [originCoords, setOriginCoords] = useState<Coordinates | null>(null);
  const [originLabel, setOriginLabel] = useState<string | null>(null);
  const [manualAddress, setManualAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [routing, setRouting] = useState(false);
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [isTooFar, setIsTooFar] = useState(false);
  const [venueDetailsOpen, setVenueDetailsOpen] = useState(false);

  // Story timeline state
  const [storyActive, setStoryActive] = useState(false);
  const [currentStage, setCurrentStage] = useState<StageId>("understand");
  const [chipsVisible, setChipsVisible] = useState(false);
  const [typedLength, setTypedLength] = useState(0);
  const [remainingMeters, setRemainingMeters] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [followPaused, setFollowPaused] = useState(false);
  const [showArrivalCard, setShowArrivalCard] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const speedRef = useRef<(typeof SPEED_OPTIONS)[number]>(1);
  const [matchedCheckpoints, setMatchedCheckpoints] = useState<MatchedCheckpoint[]>([]);
  const [activeCheckpoint, setActiveCheckpoint] = useState<MatchedCheckpoint | null>(null);
  const [viewMode, setViewMode] = useState<"2d" | "3d">(() =>
    prefersReducedMotion() ? "2d" : "3d",
  );
  const viewModeRef = useRef<"2d" | "3d">(viewMode);

  const syncSatelliteLayer = useCallback((map: MapLibreMap) => {
    if (!map.getSource(SATELLITE_SOURCE_ID)) {
      map.addSource(SATELLITE_SOURCE_ID, {
        type: "raster",
        tiles: [ESRI_SATELLITE_TILES],
        tileSize: 256,
        attribution:
          "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
      });
    }

    if (!map.getLayer(SATELLITE_LAYER_ID)) {
      const layers = map.getStyle()?.layers ?? [];
      // Place real satellite imagery beneath roads, labels, 3D buildings, and our glowing route.
      const beforeId =
        layers.find((l) => l.id === BUILDINGS_3D_LAYER_ID)?.id ??
        layers.find((l) => l.id === ROUTE_DASH_LAYER_ID)?.id ??
        layers.find((l) => l.type === "symbol")?.id;
      map.addLayer(
        {
          id: SATELLITE_LAYER_ID,
          type: "raster",
          source: SATELLITE_SOURCE_ID,
          paint: {
            "raster-opacity": 0.96,
          },
        },
        beforeId,
      );
    } else {
      map.setLayoutProperty(SATELLITE_LAYER_ID, "visibility", "visible");
    }

    // Softly lower 3D building opacity so real rooftop imagery shows through cleanly.
    if (map.getLayer(BUILDINGS_3D_LAYER_ID)) {
      map.setPaintProperty(BUILDINGS_3D_LAYER_ID, "fill-extrusion-opacity", 0.45);
    }
  }, []);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  const sync3DBuildings = useCallback(
    (map: MapLibreMap, enabled: boolean) => {
      const style = map.getStyle();
      const layers = style?.layers ?? [];
      const buildingLayer = layers.find((layer) => {
        const l = layer as { id?: string; ["source-layer"]?: string; source?: string };
        return l["source-layer"] === "building" || l.id === "building";
      }) as { id: string; source?: string; ["source-layer"]?: string } | undefined;

      if (!buildingLayer || !buildingLayer.source) {
        return;
      }

      const sourceName = buildingLayer.source;
      const sourceLayer = buildingLayer["source-layer"] ?? "building";
      // Insert below our route layers (or first symbol label layer) so route stays visible.
      const beforeId =
        layers.find((l) => l.id === ROUTE_DASH_LAYER_ID)?.id ??
        layers.find((l) => l.type === "symbol")?.id;

      if (!enabled) {
        for (const id of [
          BUILDINGS_3D_HIGHLIGHT_LAYER_ID,
          BUILDINGS_3D_ROOF_LAYER_ID,
          BUILDINGS_3D_BAND1_LAYER_ID,
          BUILDINGS_3D_BAND2_LAYER_ID,
          BUILDINGS_3D_LAYER_ID,
        ]) {
          if (map.getLayer(id)) {
            map.setLayoutProperty(id, "visibility", "none");
          }
        }
        return;
      }

      // Atmosphere & golden-hour directional sunlight (native MapLibre GL JS v6)
      try {
        map.setLight({
          anchor: "viewport",
          color: "#FFF6E5",
          intensity: 0.65,
          position: [1.4, 210, 38],
        });
        map.setSky({
          "sky-color": "#BFD9F8",
          "horizon-color": "#F6EFE2",
          "fog-color": "#ECE6D8",
          "fog-ground-blend": 0.45,
          "horizon-fog-blend": 0.65,
          "sky-horizon-blend": 0.55,
          "atmosphere-blend": 0.5,
        });
      } catch {
        // Ignore gracefully if older WebGL driver rejects sky uniforms.
      }

      // Deterministic 6-bucket seed per real building polygon for colour, height & roofline variety
      const buildingSeed = [
        "%",
        [
          "round",
          [
            "abs",
            [
              "+",
              ["to-number", ["coalesce", ["id"], 0]],
              ["*", ["to-number", ["coalesce", ["get", "render_height"], 9]], 3],
              ["*", ["to-number", ["coalesce", ["get", "render_min_height"], 0]], 7],
            ],
          ],
        ],
        6,
      ];

      // Varied architectural skyline heights (real height scaled + per-building tier variation)
      const baseMappedHeight = [
        "*",
        ["coalesce", ["get", "render_height"], ["get", "height"], 8],
        2.2,
      ];

      const tierBoostExpr = [
        "match",
        buildingSeed,
        0,
        0,
        1,
        8,
        2,
        16,
        3,
        4,
        4,
        12,
        5,
        22,
        6,
      ];

      const tallHeightExpr = [
        "+",
        ["max", 12, baseMappedHeight],
        tierBoostExpr,
      ] as unknown as number;

      const roofBaseExpr = tallHeightExpr;
      const roofTopExpr = [
        "+",
        ["max", 12, baseMappedHeight],
        tierBoostExpr,
        [
          "match",
          buildingSeed,
          0,
          1.4,
          1,
          2.8,
          2,
          2.2,
          3,
          1.6,
          4,
          3.2,
          5,
          3.8,
          2.0,
        ],
      ] as unknown as number;

      if (!map.getLayer(BUILDINGS_3D_LAYER_ID)) {
        map.addLayer(
          {
            id: BUILDINGS_3D_LAYER_ID,
            type: "fill-extrusion",
            source: sourceName,
            "source-layer": sourceLayer,
            minzoom: 14,
            paint: {
              // Vibrant GDG-harmonised 6-colour architectural facade palette
              "fill-extrusion-color": [
                "match",
                buildingSeed,
                0,
                "#F3EEE4",
                1,
                "#9BB6FF",
                2,
                "#FFE169",
                3,
                "#8FE0B7",
                4,
                "#F7A8A0",
                5,
                "#CBD5E1",
                "#ECE7DC",
              ] as unknown as string,
              "fill-extrusion-height": tallHeightExpr,
              "fill-extrusion-base": [
                "coalesce",
                ["get", "render_min_height"],
                ["get", "min_height"],
                0,
              ],
              "fill-extrusion-opacity": 0.92,
              "fill-extrusion-vertical-gradient": true,
            },
          },
          beforeId,
        );
      } else {
        map.setLayoutProperty(BUILDINGS_3D_LAYER_ID, "visibility", "visible");
      }

      // Subtle multi-story architectural floor/window bands for realistic depth
      const band1Base = ["*", tallHeightExpr, 0.34] as unknown as number;
      const band1Top = ["+", ["*", tallHeightExpr, 0.34], 1.2] as unknown as number;
      const band2Base = ["*", tallHeightExpr, 0.68] as unknown as number;
      const band2Top = ["+", ["*", tallHeightExpr, 0.68], 1.2] as unknown as number;

      if (!map.getLayer(BUILDINGS_3D_BAND1_LAYER_ID)) {
        map.addLayer(
          {
            id: BUILDINGS_3D_BAND1_LAYER_ID,
            type: "fill-extrusion",
            source: sourceName,
            "source-layer": sourceLayer,
            minzoom: 15,
            paint: {
              "fill-extrusion-color": "#1E293B",
              "fill-extrusion-base": band1Base,
              "fill-extrusion-height": band1Top,
              "fill-extrusion-opacity": 0.28,
              "fill-extrusion-vertical-gradient": false,
            },
          },
          beforeId,
        );
      } else {
        map.setLayoutProperty(BUILDINGS_3D_BAND1_LAYER_ID, "visibility", "visible");
      }

      if (!map.getLayer(BUILDINGS_3D_BAND2_LAYER_ID)) {
        map.addLayer(
          {
            id: BUILDINGS_3D_BAND2_LAYER_ID,
            type: "fill-extrusion",
            source: sourceName,
            "source-layer": sourceLayer,
            minzoom: 15,
            paint: {
              "fill-extrusion-color": "#1E293B",
              "fill-extrusion-base": band2Base,
              "fill-extrusion-height": band2Top,
              "fill-extrusion-opacity": 0.28,
              "fill-extrusion-vertical-gradient": false,
            },
          },
          beforeId,
        );
      } else {
        map.setLayoutProperty(BUILDINGS_3D_BAND2_LAYER_ID, "visibility", "visible");
      }

      // Contrasting rooftop cap / crown layer for crisp architectural silhouette variation
      if (!map.getLayer(BUILDINGS_3D_ROOF_LAYER_ID)) {
        map.addLayer(
          {
            id: BUILDINGS_3D_ROOF_LAYER_ID,
            type: "fill-extrusion",
            source: sourceName,
            "source-layer": sourceLayer,
            minzoom: 14,
            paint: {
              "fill-extrusion-color": [
                "match",
                buildingSeed,
                0,
                "#57534E",
                1,
                "#1A4BFF",
                2,
                "#B45309",
                3,
                "#007A41",
                4,
                "#C53028",
                5,
                "#334155",
                "#3A3D36",
              ] as unknown as string,
              "fill-extrusion-base": roofBaseExpr,
              "fill-extrusion-height": roofTopExpr,
              "fill-extrusion-opacity": 0.9,
              "fill-extrusion-vertical-gradient": false,
            },
          },
          beforeId,
        );
      } else {
        map.setLayoutProperty(BUILDINGS_3D_ROOF_LAYER_ID, "visibility", "visible");
      }

      // Only highlight the LRC building if a real OpenFreeMap polygon exists at its coordinates.
      const venuePt = map.project([coordinates.lng, coordinates.lat]);
      const hits = map.queryRenderedFeatures(venuePt, {
        layers: [BUILDINGS_3D_LAYER_ID],
      });
      const match = hits.find((f) => f.id !== undefined && f.id !== null);
      if (match && match.id !== undefined) {
        if (!map.getLayer(BUILDINGS_3D_HIGHLIGHT_LAYER_ID)) {
          map.addLayer(
            {
              id: BUILDINGS_3D_HIGHLIGHT_LAYER_ID,
              type: "fill-extrusion",
              source: sourceName,
              "source-layer": sourceLayer,
              minzoom: 14,
              filter: ["==", ["id"], match.id],
              paint: {
                "fill-extrusion-color": "#1A4BFF",
                "fill-extrusion-height": roofTopExpr,
                "fill-extrusion-base": [
                  "coalesce",
                  ["get", "render_min_height"],
                  ["get", "min_height"],
                  0,
                ],
                "fill-extrusion-opacity": 0.9,
                "fill-extrusion-vertical-gradient": true,
              },
            },
            beforeId,
          );
        } else {
          map.setFilter(BUILDINGS_3D_HIGHLIGHT_LAYER_ID, ["==", ["id"], match.id]);
          map.setLayoutProperty(BUILDINGS_3D_HIGHLIGHT_LAYER_ID, "visibility", "visible");
        }
      }
    },
    [coordinates.lat, coordinates.lng],
  );

  const handleToggleViewMode = useCallback(() => {
    if (prefersReducedMotion()) return;
    setViewMode((prev) => {
      const next = prev === "3d" ? "2d" : "3d";
      const map = mapRef.current;
      if (map && map.isStyleLoaded()) {
        sync3DBuildings(map, next === "3d");
        threeRobotRef.current?.setVisible(next === "3d");
        if (mascotImgRef.current) {
          mascotImgRef.current.style.display =
            next === "3d" && threeRobotRef.current ? "none" : "block";
        }
        map.easeTo({
          pitch: next === "3d" ? 60 : 0,
          bearing: next === "3d" ? map.getBearing() : 0,
          duration: 450,
        });
      }
      return next;
    });
  }, [sync3DBuildings]);

  const killTimeline = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    setIsPaused(false);
  }, []);

  const clearDynamicMarkers = useCallback(() => {
    cometMarkerRef.current?.remove();
    cometMarkerRef.current = null;
    if (threeRobotRef.current) {
      threeRobotRef.current.dispose();
      threeRobotRef.current = null;
    }
    mascotMarkerRef.current?.remove();
    mascotMarkerRef.current = null;
    mascotImgRef.current = null;
    routeEndMarkerRef.current?.remove();
    routeEndMarkerRef.current = null;
    checkpointMarkersRef.current.forEach((m) => m.remove());
    checkpointMarkersRef.current.clear();
    checkpointElsRef.current.clear();
    setActiveCheckpoint(null);
  }, []);

  const renderCheckpointMarkers = useCallback((items: MatchedCheckpoint[]) => {
    const map = mapRef.current;
    const maplibre = mapLibreRef.current;
    if (!map || !maplibre) return;

    checkpointMarkersRef.current.forEach((m) => m.remove());
    checkpointMarkersRef.current.clear();
    checkpointElsRef.current.clear();

    for (const cp of items) {
      // Destination already uses the main venue pin (red #E6392E).
      if (cp.type === "destination") continue;

      const root = document.createElement("div");
      root.className = "relative flex items-center justify-center";
      root.setAttribute("role", "img");
      root.setAttribute("aria-label", cp.name);

      const dot = document.createElement("div");
      if (cp.type === "gate") {
        dot.className =
          "relative z-10 h-5 w-5 rounded-full border-2 border-[#111210] bg-[#1A4BFF] shadow-md";
      } else if (cp.type === "landmark") {
        dot.className =
          "relative z-10 h-5 w-5 rounded-full border-2 border-[#111210] bg-[#00A859] shadow-md";
      } else {
        dot.className =
          "relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111210] bg-[#FFD000] text-[11px] font-black text-[#111210] shadow-md";
        dot.textContent = "!";
      }
      root.appendChild(dot);

      const marker = new maplibre.Marker({ element: root, anchor: "center" })
        .setLngLat([cp.lng, cp.lat])
        .addTo(map);
      checkpointMarkersRef.current.set(cp.id, marker);
      checkpointElsRef.current.set(cp.id, dot);
    }
  }, []);

  const pulseCheckpointMarker = useCallback((cp: MatchedCheckpoint) => {
    const el = checkpointElsRef.current.get(cp.id);
    if (!el || prefersReducedMotion()) return;
    el.classList.remove("agent-caution-pulse-twice", "agent-landmark-glow-once");
    void el.offsetWidth;
    if (cp.type === "caution") {
      el.classList.add("agent-caution-pulse-twice");
    } else if (cp.type === "landmark") {
      el.classList.add("agent-landmark-glow-once");
    } else if (cp.type === "gate") {
      el.classList.add("agent-landmark-glow-once");
    }
  }, []);

  const handleCycleSpeed = useCallback(() => {
    setSpeed((prev) => {
      const idx = SPEED_OPTIONS.indexOf(prev);
      const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length] ?? 1;
      speedRef.current = next;
      timelineRef.current?.timeScale(next);
      return next;
    });
  }, []);

  const clearRouteLayers = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const id of [ROUTE_LINE_LAYER_ID, ROUTE_GLOW_LAYER_ID, ROUTE_DASH_LAYER_ID]) {
      if (map.getLayer(id)) map.removeLayer(id);
    }
    for (const id of [ROUTE_ACTIVE_SOURCE_ID, ROUTE_DASH_SOURCE_ID]) {
      if (map.getSource(id)) map.removeSource(id);
    }
  }, []);

  const triggerVenueEffects = useCallback((skipAnimation: boolean) => {
    const pinEl = venuePinInnerRef.current;
    const r1 = rippleOneRef.current;
    const r2 = rippleTwoRef.current;
    if (pinEl) {
      pinEl.classList.remove("agent-pin-drop");
    }
    if (r1) r1.classList.remove("agent-ripple-ring");
    if (r2) r2.classList.remove("agent-ripple-ring-delay");

    if (skipAnimation) return;

    requestAnimationFrame(() => {
      if (!mountedRef.current) return;
      if (pinEl) {
        void pinEl.offsetWidth;
        pinEl.classList.add("agent-pin-drop");
      }
      if (r1) {
        void r1.offsetWidth;
        r1.classList.add("agent-ripple-ring");
      }
      if (r2) {
        void r2.offsetWidth;
        r2.classList.add("agent-ripple-ring-delay");
      }
    });

    setConfettiKey((k) => k + 1);
  }, []);

  const getRouteBounds = useCallback((coords: [number, number][], origin: Coordinates): LngLatBoundsLike => {
    let minLng = origin.lng;
    let maxLng = origin.lng;
    let minLat = origin.lat;
    let maxLat = origin.lat;
    for (const [lng, lat] of coords) {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    // Always include the venue pin inside the planned overview frame.
    if (coordinates.lng < minLng) minLng = coordinates.lng;
    if (coordinates.lng > maxLng) maxLng = coordinates.lng;
    if (coordinates.lat < minLat) minLat = coordinates.lat;
    if (coordinates.lat > maxLat) maxLat = coordinates.lat;

    return [
      [minLng, minLat],
      [maxLng, maxLat],
    ];
  }, [coordinates.lat, coordinates.lng]);

  const setOriginPin = useCallback((coords: Coordinates, label: string) => {
    const map = mapRef.current;
    const maplibre = mapLibreRef.current;
    if (!map || !maplibre) return;

    if (originMarkerRef.current) {
      originMarkerRef.current.setLngLat([coords.lng, coords.lat]);
    } else {
      const el = document.createElement("div");
      el.className =
        "h-4 w-4 rounded-full border-2 border-[#F6F3EC] bg-[#111210] shadow-md";
      el.setAttribute("aria-label", label);
      originMarkerRef.current = new maplibre.Marker({ element: el })
        .setLngLat([coords.lng, coords.lat])
        .addTo(map);
    }
  }, []);

  const buildRouteEndMarkerIfShort = useCallback(
    (route: RouteData) => {
      routeEndMarkerRef.current?.remove();
      routeEndMarkerRef.current = null;

      if (route.endpointGapMeters <= STOP_SHORT_THRESHOLD_METERS) return;
      const map = mapRef.current;
      const maplibre = mapLibreRef.current;
      const last = route.coordinates[route.coordinates.length - 1];
      if (!map || !maplibre || !last) return;

      const el = document.createElement("div");
      el.className =
        "flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#111210] bg-[#E6392E] shadow-sm";
      el.setAttribute("title", "Mapped route ends here");
      el.setAttribute("aria-label", "Mapped route ends here");
      routeEndMarkerRef.current = new maplibre.Marker({ element: el, anchor: "center" })
        .setLngLat(last)
        .addTo(map);
    },
    [],
  );

  const ensureRunnerMarkers = useCallback(
    (startCoord: [number, number]) => {
      const map = mapRef.current;
      const maplibre = mapLibreRef.current;
      if (!map || !maplibre) return;

      if (!cometMarkerRef.current) {
        const comet = document.createElement("div");
        comet.className =
          "h-5 w-5 rounded-full border-[3px] border-[#111210] bg-[#FFD000] shadow-[0_0_16px_6px_rgba(255,208,0,0.75)]";
        comet.setAttribute("aria-hidden", "true");
        cometMarkerRef.current = new maplibre.Marker({ element: comet, anchor: "center" })
          .setLngLat(startCoord)
          .addTo(map);
      } else {
        cometMarkerRef.current.setLngLat(startCoord);
      }

      if (!mascotMarkerRef.current) {
        const wrap = document.createElement("div");
        wrap.className = "pointer-events-none flex select-none flex-col items-center";

        // 3D articulated Three.js robot (used in 3D mode, normal motion)
        if (!prefersReducedMotion()) {
          try {
            const robotCtrl = create3DRobotController();
            robotCtrl.setVisible(viewModeRef.current === "3d");
            wrap.appendChild(robotCtrl.element);
            threeRobotRef.current = robotCtrl;
          } catch (err) {
            console.error("[AgentRun3D] Could not create 3D robot canvas:", err);
          }
        }

        // Flat 2D mascot fallback (used in 2D mode / reduced motion)
        const img = document.createElement("img");
        img.src = "/mascot/gdg-mascot.png?v=2";
        img.alt = "GDG workshop mascot";
        img.width = 46;
        img.height = 46;
        img.className =
          "h-[46px] w-[46px] object-contain drop-shadow-[0_4px_8px_rgba(17,18,16,0.28)]";
        img.style.transformOrigin = "bottom center";
        img.style.display =
          viewModeRef.current === "3d" && threeRobotRef.current ? "none" : "block";
        wrap.appendChild(img);
        mascotImgRef.current = img;

        // Offset strictly above the yellow comet head so the head & route stay visible.
        mascotMarkerRef.current = new maplibre.Marker({
          element: wrap,
          anchor: "bottom",
          offset: [0, -10],
        })
          .setLngLat(startCoord)
          .addTo(map);
      } else {
        mascotMarkerRef.current.setLngLat(startCoord);
      }
    },
    [],
  );

  const setupRouteLayers = useCallback(
    (route: RouteData, initialProgress: number) => {
      const map = mapRef.current;
      if (!map) return;
      clearRouteLayers();

      const fc = {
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

      // Faint dashed planned route layer (Stage 2: PLAN).
      map.addSource(ROUTE_DASH_SOURCE_ID, {
        type: "geojson",
        data: fc,
      });
      map.addLayer({
        id: ROUTE_DASH_LAYER_ID,
        type: "line",
        source: ROUTE_DASH_SOURCE_ID,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": "#111210",
          "line-opacity": initialProgress >= 1 ? 0 : 0.35,
          "line-width": 3,
          "line-dasharray": [2.2, 2.2],
        },
      });

      // Active glowing cobalt route layer with lineMetrics for line-gradient drawing (Stage 3: ACT).
      map.addSource(ROUTE_ACTIVE_SOURCE_ID, {
        type: "geojson",
        lineMetrics: true,
        data: fc,
      });
      map.addLayer({
        id: ROUTE_GLOW_LAYER_ID,
        type: "line",
        source: ROUTE_ACTIVE_SOURCE_ID,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-width": 11,
          "line-blur": 6,
          "line-opacity": 0.45,
          "line-gradient": buildLineGradient(initialProgress, "#1A4BFF"),
        },
      });
      map.addLayer({
        id: ROUTE_LINE_LAYER_ID,
        type: "line",
        source: ROUTE_ACTIVE_SOURCE_ID,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-width": 5,
          "line-gradient": buildLineGradient(initialProgress, "#1A4BFF"),
        },
      });
    },
    [clearRouteLayers],
  );

  const playAgentRun = useCallback(
    (route: RouteData, origin: Coordinates) => {
      const map = mapRef.current;
      if (!map || route.coordinates.length < 2) return;

      killTimeline();
      clearDynamicMarkers();

      const firstCoord = route.coordinates[0];
      const lastCoord = route.coordinates[route.coordinates.length - 1];
      if (!firstCoord || !lastCoord) return;

      const reduced = prefersReducedMotion();
      followPausedRef.current = false;
      setFollowPaused(false);
      setStoryActive(true);
      setShowArrivalCard(false);
      setChipsVisible(true);

      setupRouteLayers(route, reduced ? 1 : 0);
      buildRouteEndMarkerIfShort(route);

      const matched = findMatchedCheckpoints(route.coordinates);
      setMatchedCheckpoints(matched);
      setActiveCheckpoint(null);
      renderCheckpointMarkers(matched);

      const turfLine = lineString(route.coordinates);
      const totalKm = Math.max(0.001, length(turfLine, { units: "kilometers" }));
      const routeBounds = getRouteBounds(route.coordinates, origin);

      // Reduced motion: skip Flip, camera moves, confetti — show finished route & arrival card immediately.
      if (reduced) {
        setCurrentStage("check");
        setTypedLength(TASK_TEXT.length);
        setRemainingMeters(0);
        setShowArrivalCard(true);
        ensureRunnerMarkers(lastCoord);
        map.fitBounds(routeBounds, {
          padding: getMapPadding(true),
          duration: 0,
          maxZoom: 16.5,
        });
        return;
      }

      ensureRunnerMarkers(firstCoord);
      setCurrentStage("understand");
      setTypedLength(0);
      setRemainingMeters(route.distanceMeters);

      const initialAhead = along(turfLine, Math.min(totalKm, 0.04), {
        units: "kilometers",
      });
      smoothedBearingRef.current = bearing(point(firstCoord), initialAhead);

      const typeState = { chars: 0 };
      const actState = { progress: 0 };
      const orbitState = { angle: 0 };

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
      });
      tl.timeScale(speedRef.current);

      // Stage 1 — UNDERSTAND (~1.8s): typed task card + wide camera diving toward start point.
      tl.addLabel("understand", 0)
        .call(() => {
          setCurrentStage("understand");
          setShowArrivalCard(false);
          setRemainingMeters(route.distanceMeters);
          if (map.getLayer(ROUTE_DASH_LAYER_ID)) {
            map.setPaintProperty(ROUTE_DASH_LAYER_ID, "line-opacity", 0);
          }
          if (map.getLayer(ROUTE_LINE_LAYER_ID)) {
            map.setPaintProperty(ROUTE_LINE_LAYER_ID, "line-gradient", buildLineGradient(0, "#1A4BFF"));
            map.setPaintProperty(ROUTE_GLOW_LAYER_ID, "line-gradient", buildLineGradient(0, "#1A4BFF"));
          }
          if (!followPausedRef.current) {
            map.jumpTo({
              center: [(origin.lng + coordinates.lng) / 2, (origin.lat + coordinates.lat) / 2],
              zoom: 12.2,
              pitch: 0,
              bearing: 0,
            });
            map.flyTo({
              center: firstCoord,
              zoom: 17.3,
              pitch: 55,
              duration: 1500,
              essential: true,
            });
          }
        }, [], "understand")
        .to(
          typeState,
          {
            chars: TASK_TEXT.length,
            duration: 1.4,
            ease: "none",
            onUpdate: () => {
              setTypedLength(Math.round(typeState.chars));
            },
          },
          "understand+=0.15",
        )
        .to({}, { duration: 0.35 }, "understand+=1.55");

      // Stage 2 — PLAN (~1.6s): pull back to show full route as faint dashed line + stagger chips.
      tl.addLabel("plan", 1.9)
        .call(() => {
          setCurrentStage("plan");
          setShowArrivalCard(false);
          setTypedLength(TASK_TEXT.length);
          if (map.getLayer(ROUTE_DASH_LAYER_ID)) {
            map.setPaintProperty(ROUTE_DASH_LAYER_ID, "line-opacity", 0.42);
          }
          if (!followPausedRef.current) {
            map.fitBounds(routeBounds, {
              padding: getMapPadding(false),
              duration: 1100,
              maxZoom: 16.2,
              pitch: 15,
              bearing: 0,
            });
          }
        }, [], "plan")
        .to({}, { duration: 1.5 }, "plan");

      // Stage 3 — ACT (~20s excluding ~2s pauses at verified checkpoints within 40m).
      const updateActFrame = () => {
        const p = actState.progress;
        const distKm = Math.min(totalKm, totalKm * p);
        const currPt = along(turfLine, distKm, { units: "kilometers" });
        const lookAheadPt = along(turfLine, Math.min(totalKm, distKm + 0.06), {
          units: "kilometers",
        });
        const currLngLat = currPt.geometry.coordinates as [number, number];

      // Update comet head & mascot (3D Three.js robot in 3D mode, 2D sticker in 2D mode).
      cometMarkerRef.current?.setLngLat(currLngLat);
      mascotMarkerRef.current?.setLngLat(currLngLat);

      let leanVal = 0;
      // Smoothed Turf bearing + gentle lean into turns (clamped ±10deg).
      if (distKm < totalKm - 0.005) {
        const rawBearing = bearing(currPt, lookAheadPt);
        const delta = normalizeAngleDelta(smoothedBearingRef.current, rawBearing);
        smoothedBearingRef.current += delta * 0.14;
        leanVal = Math.max(-10, Math.min(10, delta * 0.35));
        if (mascotImgRef.current) {
          mascotImgRef.current.style.transform = `rotate(${leanVal.toFixed(2)}deg)`;
        }
      } else if (mascotImgRef.current) {
        mascotImgRef.current.style.transform = "rotate(0deg)";
      }

      if (threeRobotRef.current) {
        threeRobotRef.current.setVisible(viewModeRef.current === "3d");
        threeRobotRef.current.updateState({
          isMoving: distKm < totalKm - 0.005,
          headingDeg: smoothedBearingRef.current,
          cameraBearingDeg: map.getBearing(),
          leanDeg: leanVal,
          hop: 0,
        });
      }

        // Draw glowing cobalt line with short yellow comet tail via line-gradient.
        if (map.getLayer(ROUTE_LINE_LAYER_ID)) {
          const grad = buildLineGradient(p, "#1A4BFF");
          map.setPaintProperty(ROUTE_LINE_LAYER_ID, "line-gradient", grad);
          map.setPaintProperty(ROUTE_GLOW_LAYER_ID, "line-gradient", grad);
        }

        // Live remaining-distance countdown from real route distance.
        setRemainingMeters(Math.max(0, route.distanceMeters * (1 - p)));

        // Camera follows closely at activeZoomRef (user scroll/pinch zoom updates it cleanly).
        if (!followPausedRef.current) {
          const is3D = viewModeRef.current === "3d";
          map.jumpTo({
            center: currLngLat,
            zoom: activeZoomRef.current,
            pitch: is3D ? 62 : 0,
            bearing: is3D ? smoothedBearingRef.current : 0,
          });
        }
      };

      const midCheckpoints = matched.filter(
        (cp) => cp.type !== "destination" && cp.progress > 0.02 && cp.progress < 0.98,
      );

      tl.addLabel("act", 3.4).call(
        () => {
          setCurrentStage("act");
          setShowArrivalCard(false);
          setActiveCheckpoint(null);
          if (map.getLayer(ROUTE_DASH_LAYER_ID)) {
            map.setPaintProperty(ROUTE_DASH_LAYER_ID, "line-opacity", 0.18);
          }
          // Snap straight into close-up follow zoom (17.6) so updateActFrame never cancels an easeTo.
          activeZoomRef.current = 17.6;
        },
        [],
        "act",
      );

      let cursorProgress = 0;
      for (const cp of midCheckpoints) {
        const segLen = Math.max(0, cp.progress - cursorProgress);
        if (segLen > 0.001) {
          tl.to(actState, {
            progress: cp.progress,
            duration: ACT_DURATION_SECONDS * segLen,
            ease: "none",
            onUpdate: updateActFrame,
          });
        }
        // Pause ~2 seconds at checkpoint, pulse marker, show preview card, mascot reacts.
        tl.call(() => {
          setActiveCheckpoint(cp);
          pulseCheckpointMarker(cp);
          if (mascotImgRef.current) {
            mascotImgRef.current.style.transform = "translateY(-6px) rotate(-6deg)";
          }
          threeRobotRef.current?.updateState({
            isMoving: false,
            hop: 0.35,
            leanDeg: -6,
          });
        })
          .to({}, { duration: CHECKPOINT_PAUSE_SECONDS })
          .call(() => {
            setActiveCheckpoint(null);
            if (mascotImgRef.current) {
              mascotImgRef.current.style.transform = "rotate(0deg)";
            }
          });
        cursorProgress = cp.progress;
      }

      const remainingSeg = Math.max(0, 1 - cursorProgress);
      if (remainingSeg > 0.001) {
        tl.to(actState, {
          progress: 1,
          duration: ACT_DURATION_SECONDS * remainingSeg,
          ease: "none",
          onUpdate: updateActFrame,
        });
      }

      // Stage 4 — CHECK (~2.0s): orbit venue once, pin drop bounce, ripple rings, confetti, arrival card.
      tl.addLabel("check")
        .call(() => {
          setCurrentStage("check");
          setRemainingMeters(0);
          setActiveCheckpoint(null);
          orbitBaseBearingRef.current = map.getBearing();
          if (map.getLayer(ROUTE_DASH_LAYER_ID)) {
            map.setPaintProperty(ROUTE_DASH_LAYER_ID, "line-opacity", 0);
          }
          if (map.getLayer(ROUTE_LINE_LAYER_ID)) {
            const fullGrad = buildLineGradient(1, "#1A4BFF");
            map.setPaintProperty(ROUTE_LINE_LAYER_ID, "line-gradient", fullGrad);
            map.setPaintProperty(ROUTE_GLOW_LAYER_ID, "line-gradient", fullGrad);
          }
          if (mascotImgRef.current) {
            mascotImgRef.current.style.transform = "rotate(0deg)";
          }
          cometMarkerRef.current?.setLngLat(lastCoord);
          mascotMarkerRef.current?.setLngLat(lastCoord);
          if (threeRobotRef.current) {
            threeRobotRef.current.updateState({
              isMoving: false,
              hop: 0,
              leanDeg: 0,
            });
          }
          triggerVenueEffects(false);
          setShowArrivalCard(true);
        })
        .to(
          orbitState,
          {
            angle: 360,
            duration: 2.0,
            ease: "power2.inOut",
            onUpdate: () => {
              if (!followPausedRef.current) {
                const progress = orbitState.angle / 360;
                const is3D = viewModeRef.current === "3d";
                map.jumpTo({
                  center: [coordinates.lng, coordinates.lat],
                  zoom: 16.4,
                  pitch: is3D ? 55 - progress * 20 : 0,
                  bearing: is3D ? orbitBaseBearingRef.current + orbitState.angle : 0,
                  padding: getMapPadding(true),
                });
              }
            },
          },
          "check",
        );

      timelineRef.current = tl;
    },
    [
      buildRouteEndMarkerIfShort,
      clearDynamicMarkers,
      coordinates.lat,
      coordinates.lng,
      ensureRunnerMarkers,
      getRouteBounds,
      killTimeline,
      pulseCheckpointMarker,
      renderCheckpointMarkers,
      setupRouteLayers,
      triggerVenueEffects,
    ],
  );

  const handleSeekStage = useCallback((stage: StageId) => {
    const tl = timelineRef.current;
    if (!tl) return;
    followPausedRef.current = false;
    setFollowPaused(false);
    setCurrentStage(stage);
    tl.seek(stage, false);
    if (stage === "check") {
      setShowArrivalCard(true);
      setRemainingMeters(0);
    } else {
      setShowArrivalCard(false);
    }
  }, []);

  const handleTogglePause = useCallback(() => {
    const tl = timelineRef.current;
    if (!tl) return;
    if (tl.paused()) {
      tl.play();
      setIsPaused(false);
    } else {
      tl.pause();
      setIsPaused(true);
    }
  }, []);

  const handleSkip = useCallback(() => {
    const tl = timelineRef.current;
    const map = mapRef.current;
    if (tl) {
      tl.seek("check", false);
      tl.progress(1, false);
    }
    setCurrentStage("check");
    setTypedLength(TASK_TEXT.length);
    setRemainingMeters(0);
    setShowArrivalCard(true);
    setIsPaused(false);
    if (map && routeData) {
      map.fitBounds(
        getRouteBounds(routeData.coordinates, originCoords ?? coordinates),
        {
          padding: getMapPadding(true),
          duration: prefersReducedMotion() ? 0 : 450,
          maxZoom: 16.5,
          pitch: 0,
          bearing: 0,
        },
      );
    }
  }, [coordinates, getRouteBounds, originCoords, routeData]);

  const handleReplay = useCallback(() => {
    if (!routeData || !originCoords) return;
    playAgentRun(routeData, originCoords);
  }, [originCoords, playAgentRun, routeData]);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    followPausedRef.current = false;
    setFollowPaused(false);

    if (routeData && storyActive && currentStage !== "check") {
      // Resume live camera follow smoothly.
      if (timelineRef.current?.paused()) {
        timelineRef.current.play();
        setIsPaused(false);
      }
      return;
    }

    map.easeTo({
      center: [coordinates.lng, coordinates.lat],
      zoom: 16,
      pitch: 0,
      bearing: 0,
      padding: getMapPadding(showArrivalCard),
      duration: prefersReducedMotion() ? 0 : 450,
    });
  }, [coordinates.lat, coordinates.lng, currentStage, routeData, showArrivalCard, storyActive]);

  const handleClose = useCallback(() => {
    killTimeline();
    onClose();
  }, [killTimeline, onClose]);

  const loadRoute = useCallback(
    async (origin: Coordinates, label: string, travelMode: TravelMode) => {
      killTimeline();
      clearDynamicMarkers();
      setStoryActive(false);
      setShowArrivalCard(false);
      setRouteError(null);
      setIsTooFar(false);
      setOriginCoords(origin);
      setOriginLabel(label);

      const straightKm = haversineKm(
        origin.lat,
        origin.lng,
        coordinates.lat,
        coordinates.lng,
      );
      if (straightKm > MAX_DISTANCE_KM) {
        clearRouteLayers();
        setRouteData(null);
        setIsTooFar(true);
        originMarkerRef.current?.remove();
        originMarkerRef.current = null;
        setRouteError(
          "You're more than 25 km away. Pick a nearby campus spot below to preview the walk, or open Google Maps.",
        );
        mapRef.current?.easeTo({
          center: [coordinates.lng, coordinates.lat],
          zoom: 16,
          duration: prefersReducedMotion() ? 0 : 400,
        });
        return;
      }

      if (!navigator.onLine) {
        clearRouteLayers();
        setRouteData(null);
        setRouteError(
          "You appear to be offline. Open Google Maps once connected.",
        );
        return;
      }

      setOriginPin(origin, label);
      setRouting(true);

      try {
        const res = await fetch("/api/directions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from: origin, mode: travelMode }),
        });
        const data = (await res.json()) as {
          ok: boolean;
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
          clearRouteLayers();
          setRouteData(null);
          setRouteError(
            data.message ??
              "Could not calculate a route right now. Open Google Maps instead.",
          );
          return;
        }

        const coords = data.geometry.coordinates;
        const last = coords[coords.length - 1];
        const endpointGapMeters = last
          ? haversineKm(last[1], last[0], coordinates.lat, coordinates.lng) * 1000
          : 0;

        const nextRoute: RouteData = {
          mode: travelMode,
          distanceMeters: data.distanceMeters ?? 0,
          durationSeconds: data.durationSeconds ?? 0,
          coordinates: coords,
          endpointGapMeters,
        };
        setRouteData(nextRoute);
        // Show the static planned route on the map and wait for the user to tap "Preview route".
        setupRouteLayers(nextRoute, 1);
        buildRouteEndMarkerIfShort(nextRoute);
        mapRef.current?.fitBounds(getRouteBounds(coords, origin), {
          padding: getMapPadding(false),
          duration: prefersReducedMotion() ? 0 : 450,
          maxZoom: 16.5,
        });
      } catch {
        if (!mountedRef.current) return;
        clearRouteLayers();
        setRouteData(null);
        setRouteError(
          "Routing service is unavailable right now. Open Google Maps instead.",
        );
      } finally {
        if (mountedRef.current) {
          setRouting(false);
        }
      }
    },
    [
      buildRouteEndMarkerIfShort,
      clearDynamicMarkers,
      clearRouteLayers,
      coordinates.lat,
      coordinates.lng,
      getRouteBounds,
      killTimeline,
      setOriginPin,
      setupRouteLayers,
    ],
  );

  const handleMyLocation = useCallback(() => {
    setLocationError(null);
    setAddressError(null);
    if (!("geolocation" in navigator)) {
      setLocationError(
        "Location is not available on this device. Enter a starting address below.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!mountedRef.current) return;
        setLocating(false);
        void loadRoute(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          "Your current location",
          mode,
        );
      },
      (err) => {
        if (!mountedRef.current) return;
        setLocating(false);
        clearRouteLayers();
        clearDynamicMarkers();
        setRouteData(null);
        setStoryActive(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Enter a starting address below or open Google Maps.",
          );
        } else {
          setLocationError(
            "Could not get your location right now. Enter a starting address below.",
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 60_000,
      },
    );
  }, [clearDynamicMarkers, clearRouteLayers, loadRoute, mode]);

  const handleMainGate = useCallback(() => {
    if (!mainGateCoordinates) return;
    setLocationError(null);
    setAddressError(null);
    void loadRoute(mainGateCoordinates, "MANIT Main Gate", mode);
  }, [loadRoute, mainGateCoordinates, mode]);

  const handleManualAddressSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setLocationError(null);
      setAddressError(null);
      const trimmed = manualAddress.trim();
      if (trimmed.length < 3) {
        setAddressError("Enter at least 3 characters for the starting address.");
        return;
      }

      if (!navigator.onLine) {
        setAddressError("You appear to be offline. Open Google Maps once connected.");
        return;
      }

      setGeocoding(true);

      try {
        const res = await fetch("/api/geocode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: trimmed }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          lat?: number;
          lng?: number;
          label?: string;
          message?: string;
        };

        if (!mountedRef.current) return;

        if (!data.ok || typeof data.lat !== "number" || typeof data.lng !== "number") {
          setAddressError(
            data.message ??
              "Could not find that address. Try adding Bhopal or a nearby landmark.",
          );
          return;
        }

        await loadRoute({ lat: data.lat, lng: data.lng }, data.label ?? trimmed, mode);
      } catch {
        if (!mountedRef.current) return;
        setAddressError(
          "Address search is unavailable right now. Try again or use Google Maps.",
        );
      } finally {
        if (mountedRef.current) {
          setGeocoding(false);
        }
      }
    },
    [loadRoute, manualAddress, mode],
  );

  const handleClearStart = useCallback(() => {
    killTimeline();
    clearDynamicMarkers();
    clearRouteLayers();
    originMarkerRef.current?.remove();
    originMarkerRef.current = null;
    setStoryActive(false);
    setShowArrivalCard(false);
    setOriginCoords(null);
    setOriginLabel(null);
    setRouteData(null);
    setRouteError(null);
    setIsTooFar(false);
    setLocationError(null);
    setAddressError(null);
  }, [clearDynamicMarkers, clearRouteLayers, killTimeline]);

  const handlePreviewRoute = useCallback(() => {
    if (!routeData || !originCoords) return;
    playAgentRun(routeData, originCoords);
  }, [originCoords, playAgentRun, routeData]);

  // Stage 0 — GSAP Flip expand from trigger button into full-screen modal (skipped under reduced motion).
  useEffect(() => {
    const dialogEl = dialogRef.current;
    if (!dialogEl || prefersReducedMotion() || !originRect) return;

    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const scaleX = Math.max(0.08, Math.min(1, originRect.width / vw));
    const scaleY = Math.max(0.08, Math.min(1, originRect.height / vh));

    const flipTween = gsap.fromTo(
      dialogEl,
      {
        transformOrigin: "top left",
        x: originRect.left,
        y: originRect.top,
        scaleX,
        scaleY,
        opacity: 0.85,
      },
      {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        duration: 0.42,
        ease: "power3.out",
        clearProps: "transform,opacity,transformOrigin",
      },
    );

    return () => {
      flipTween.kill();
      gsap.set(dialogEl, { clearProps: "transform,opacity,transformOrigin" });
    };
  }, [originRect]);

  // Body scroll lock, Escape key, initial focus.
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

  // Initialize MapLibre GL JS map (OpenFreeMap positron tiles + visible attribution).
  useEffect(() => {
    mountedRef.current = true;

    if (!navigator.onLine) {
      setMapState("error");
      setMapError(
        "You appear to be offline. Here is the venue address, or open Google Maps once connected.",
      );
      return;
    }

    const container = mapContainerRef.current;
    if (!container) return;

    let disposed = false;

    async function initMap() {
      try {
        const maplibre = await import("maplibre-gl");
        if (disposed || !mapContainerRef.current) return;
        mapLibreRef.current = maplibre;

        maplibre.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

        const map = new maplibre.Map({
          container: mapContainerRef.current,
          style: OPENFREEMAP_STYLE_URL,
          center: [coordinates.lng, coordinates.lat],
          zoom: 16,
          attributionControl: false,
        });

        map.addControl(
          new maplibre.AttributionControl({ compact: false }),
          "bottom-right",
        );

        map.addControl(
          new maplibre.NavigationControl({ showCompass: true, showZoom: true }),
          "top-right",
        );

        // Dragging the map pauses camera follow; manual zoom updates activeZoomRef cleanly.
        map.on("dragstart", () => {
          followPausedRef.current = true;
          setFollowPaused(true);
        });
        map.on("zoom", (e) => {
          if (e.originalEvent) {
            activeZoomRef.current = map.getZoom();
          }
        });

        // Venue pin with bounce wrapper & ripple rings.
        const pinRoot = document.createElement("div");
        pinRoot.className = "relative flex items-center justify-center";
        pinRoot.setAttribute("role", "img");
        pinRoot.setAttribute("aria-label", venueName);

        const r1 = document.createElement("span");
        r1.className =
          "pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border-2 border-[#1A4BFF] opacity-0";
        rippleOneRef.current = r1;

        const r2 = document.createElement("span");
        r2.className =
          "pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border-2 border-[#FFD000] opacity-0";
        rippleTwoRef.current = r2;

        const pinDot = document.createElement("div");
        pinDot.className =
          "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#111210] bg-[#E6392E] shadow-[0_6px_18px_rgba(17,18,16,0.35)]";
        pinDot.innerHTML = '<span class="h-2.5 w-2.5 rounded-full bg-[#FFD000]"></span>';
        venuePinInnerRef.current = pinDot;

        pinRoot.appendChild(r1);
        pinRoot.appendChild(r2);
        pinRoot.appendChild(pinDot);

        new maplibre.Marker({ element: pinRoot, anchor: "center" })
          .setLngLat([coordinates.lng, coordinates.lat])
          .addTo(map);

        mapRef.current = map;

        let markedReady = false;
        const markReady = () => {
          if (disposed || markedReady) return;
          markedReady = true;
          if (errorTimerRef.current !== null) {
            window.clearTimeout(errorTimerRef.current);
            errorTimerRef.current = null;
          }
          map.setPadding(getMapPadding(false));
          sync3DBuildings(map, !prefersReducedMotion() && viewModeRef.current === "3d");
          map.setPadding(getMapPadding(false));
          sync3DBuildings(map, !prefersReducedMotion() && viewModeRef.current === "3d");
          syncSatelliteLayer(map);
          if (!prefersReducedMotion() && viewModeRef.current === "3d") {
            map.easeTo({ pitch: 50, duration: 500 });
          }
          setMapState("ready");
        };

        errorTimerRef.current = window.setTimeout(() => {
          if (!disposed && !markedReady && !map.isStyleLoaded()) {
            setMapState("error");
            setMapError(
              "The map could not load right now. Use the address below or open Google Maps.",
            );
          }
        }, 15_000);

        map.once("style.load", markReady);
        map.once("load", markReady);

        map.on("error", (event) => {
          if (disposed || markedReady) return;
          console.warn("[AgentRun] map error:", event.error?.message ?? event);
        });
      } catch {
        if (!disposed) {
          setMapState("error");
          setMapError(
            "Map could not be initialized on this browser. Open Google Maps instead.",
          );
        }
      }
    }

    void initMap();

    return () => {
      disposed = true;
      mountedRef.current = false;
      killTimeline();
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
        errorTimerRef.current = null;
      }
      originMarkerRef.current?.remove();
      originMarkerRef.current = null;
      clearDynamicMarkers();
      if (threeRobotRef.current) {
        threeRobotRef.current.dispose();
        threeRobotRef.current = null;
      }
      venuePinInnerRef.current = null;
      rippleOneRef.current = null;
      rippleTwoRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [clearDynamicMarkers, coordinates.lat, coordinates.lng, killTimeline, sync3DBuildings, syncSatelliteLayer, venueName]);

  const isBusy = locating || geocoding || routing;
  const routeStoppedShort =
    routeData !== null && routeData.endpointGapMeters > STOP_SHORT_THRESHOLD_METERS;
  const googleMapsUrlWithMode = `${directionsUrl}${directionsUrl.includes("?") ? "&" : "?"}travelmode=${
    mode === "walk" ? "walking" : "driving"
  }`;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-run-title"
      className="fixed inset-0 z-[130] flex flex-col bg-[#ECE7DC] text-[#111210]"
    >
      {/* Top bar with compact controls */}
      <header className="relative z-30 flex items-center justify-between gap-2 border-b-2 border-[#111210] bg-[#F6F3EC] px-3 py-2 sm:px-5 sm:py-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#00A859]">
            The Agent Run
          </p>
          <h2
            id="agent-run-title"
            className="truncate font-display text-sm font-bold tracking-tight sm:text-lg"
          >
            {venueName}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {storyActive ? (
            <>
              <button
                type="button"
                onClick={handleCycleSpeed}
                className="inline-flex min-h-9 cursor-pointer items-center border border-[#111210] bg-[#FFD000] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#111210] hover:bg-[#111210] hover:text-[#FFD000] sm:px-2.5 sm:text-[11px]"
                aria-label={`Animation speed ${speed}x. Tap to change speed.`}
              >
                {speed}x
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 border border-[#111210] bg-[#F6F3EC] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#111210] hover:bg-[#FFD000] sm:px-2.5 sm:text-[11px]"
                aria-label={isPaused ? "Resume animation" : "Pause animation"}
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{isPaused ? "Play" : "Pause"}</span>
              </button>

              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 border border-[#111210] bg-[#F6F3EC] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#111210] hover:bg-[#FFD000] sm:px-2.5 sm:text-[11px]"
                aria-label="Skip to arrival"
              >
                <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Skip</span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 border border-[#111210] bg-[#F6F3EC] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#111210] hover:bg-[#FFD000] sm:px-2.5 sm:text-[11px]"
                aria-label="Replay route animation"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            </>
          ) : null}

          <button
            type="button"
            onClick={handleToggleViewMode}
            disabled={mapState !== "ready" || prefersReducedMotion()}
            aria-pressed={viewMode === "3d"}
            aria-label="Toggle 2D or 3D map view"
            className="inline-flex min-h-9 cursor-pointer items-center border border-[#111210] bg-[#ECE7DC] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#111210] transition-colors hover:bg-[#FFD000] disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5 sm:text-[11px]"
          >
            {viewMode === "3d" ? "3D" : "2D"}
          </button>

          <button
            type="button"
            onClick={handleRecenter}
            disabled={mapState !== "ready"}
            className={`inline-flex min-h-9 cursor-pointer items-center gap-1 border border-[#111210] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5 sm:text-[11px] ${
              followPaused
                ? "bg-[#1A4BFF] text-[#F6F3EC]"
                : "bg-[#F6F3EC] text-[#111210] hover:bg-[#FFD000]"
            }`}
            aria-label="Recenter map and resume camera follow"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {followPaused ? "Resume" : "Recenter"}
            </span>
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1 border-2 border-[#111210] bg-[#111210] px-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#F6F3EC] transition-colors hover:bg-[#E6392E] sm:text-[11px]"
            aria-label="Close map"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </header>

      {/* Main map canvas */}
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={mapContainerRef}
          className="h-full w-full"
          aria-label="Interactive map showing LRC Building, MANIT Bhopal"
        />

        {/* One-shot GDG confetti burst on CHECK stage */}
        {confettiKey > 0 && !prefersReducedMotion() ? (
          <div
            key={confettiKey}
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
          >
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className="agent-confetti-piece absolute left-0 top-0"
                style={
                  {
                    backgroundColor: piece.color,
                    width: piece.size,
                    height: piece.size,
                    animationDelay: piece.delay,
                    "--cf-x": piece.x,
                    "--cf-y": piece.y,
                    "--cf-r": piece.r,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ) : null}

        {/* Stage chips + typed task HUD (compact at 360px, clear of controls & comet head) */}
        {storyActive && chipsVisible && mapState === "ready" ? (
          <div className="pointer-events-none absolute left-2 right-2 top-2 z-20 flex flex-col gap-1.5 sm:left-4 sm:right-auto sm:top-3">
            <div className="pointer-events-auto flex flex-wrap gap-1">
              {STAGES.map((stage) => {
                const active = currentStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleSeekStage(stage.id)}
                    className={`cursor-pointer border border-[#111210] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] transition-colors sm:px-2.5 sm:text-[10px] ${
                      active
                        ? "bg-[#111210] text-[#FFD000]"
                        : "bg-[#F6F3EC]/95 text-[#111210] hover:bg-[#FFD000]"
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>

            {currentStage === "understand" ? (
              <div className="w-fit max-w-[260px] border-2 border-[#111210] bg-[#111210] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#F6F3EC] sm:max-w-xs sm:text-xs">
                {TASK_TEXT.slice(0, typedLength)}
                <span className="agent-caret ml-0.5 inline-block h-3 w-1.5 bg-[#FFD000] align-middle" />
              </div>
            ) : null}

            {currentStage === "act" && remainingMeters !== null ? (
              <div
                aria-live="polite"
                className="w-fit border-2 border-[#111210] bg-[#F6F3EC]/95 px-2.5 py-1 font-mono text-[11px] font-bold text-[#111210]"
              >
                <span className="text-[#1A4BFF]">Remaining:</span>{" "}
                {formatDistance(remainingMeters)}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Large bold on-map checkpoint callout (positioned clear of top controls & route head) */}
        {activeCheckpoint && mapState === "ready" ? (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-x-3 top-20 z-20 flex justify-center sm:inset-x-6 sm:top-16"
          >
            <div
              className={`map-bubble-enter w-full max-w-xl border-[3px] border-[#111210] px-4 py-3 text-center shadow-[6px_6px_0_#111210] sm:px-6 sm:py-4 ${
                activeCheckpoint.type === "caution"
                  ? "bg-[#FFD000] text-[#111210]"
                  : activeCheckpoint.type === "landmark"
                    ? "bg-[#00A859] text-[#F6F3EC]"
                    : activeCheckpoint.type === "gate"
                      ? "bg-[#1A4BFF] text-[#F6F3EC]"
                      : "bg-[#E6392E] text-[#F6F3EC]"
              }`}
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-90 sm:text-xs">
                {activeCheckpoint.type} · preview
              </p>
              <h3 className="mt-1 font-display text-2xl font-black leading-tight tracking-tight sm:text-4xl">
                {activeCheckpoint.name}
              </h3>
              <p className="mt-1.5 text-sm font-bold leading-snug sm:text-lg">
                {activeCheckpoint.message.replace(/^Preview:\s*/i, "")}
              </p>
            </div>
          </div>
        ) : null}

        {/* Loading indicator */}
        {mapState === "loading" ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#ECE7DC]/80">
            <div className="border-2 border-[#111210] bg-[#F6F3EC] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em]">
              Loading map...
            </div>
          </div>
        ) : null}

        {/* Offline / error fallback */}
        {mapState === "error" ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#ECE7DC] p-5">
            <div className="w-full max-w-md border-2 border-[#111210] bg-[#F6F3EC] p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#E6392E]">
                Map unavailable
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold">{venueName}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#262924]">
                {mapError ??
                  "The map could not load right now. Use the address below or open Google Maps."}
              </p>
              <p className="mt-3 border-t border-[#111210]/15 pt-3 text-sm font-medium text-[#111210]">
                {venueAddress}
              </p>
              <p className="mt-1 font-mono text-xs text-[#3A3D36]">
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

        {/* Welcome 3D waving robot pointing to the location picker before a start is chosen */}
        {mapState !== "error" && !storyActive && !originLabel ? (
          <AgentWelcomeGuide />
        ) : null}

        {/* Start Picker bottom sheet / left rail (collapses while route plays) */}
        {mapState !== "error" && !storyActive ? (
          <aside className="absolute bottom-2 left-2 right-2 z-20 max-h-[60dvh] overflow-y-auto border-2 border-[#111210] bg-[#F6F3EC]/95 p-4 backdrop-blur-sm md:bottom-auto md:left-4 md:right-auto md:top-4 md:max-h-[calc(100%-2rem)] md:w-[368px] md:p-5">
            {/* Title, date/time, and collapsible Venue details */}
            <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-[#111210]">
              {venueName}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#3A3D36]">{dateTimeLabel}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-expanded={venueDetailsOpen}
                onClick={() => setVenueDetailsOpen((v) => !v)}
                className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-[#1A4BFF] underline underline-offset-4 hover:text-[#111210]"
              >
                {venueDetailsOpen ? "Hide venue details" : "Venue details"}
              </button>
            </div>
            {venueDetailsOpen ? (
              <div className="mt-2 border-l-2 border-[#111210]/25 pl-3 text-sm leading-relaxed text-[#262924]">
                <p>{venueAddress}</p>
                <p className="mt-1 font-medium">Hall not yet announced.</p>
              </div>
            ) : null}

            {/* Start section */}
            <div className="mt-4">
              <p className="text-sm font-bold text-[#111210]">
                Where are you starting from?
              </p>

              {originLabel ? (
                <div className="mt-2 flex items-center justify-between gap-2 border border-[#111210] bg-white px-3 py-2.5">
                  <p className="min-w-0 truncate text-sm font-medium text-[#111210]" title={originLabel}>
                    {originLabel}
                  </p>
                  <button
                    type="button"
                    onClick={handleClearStart}
                    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center px-2 text-sm font-bold text-[#1A4BFF] underline underline-offset-4 hover:text-[#111210]"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleMyLocation}
                      disabled={isBusy || mapState !== "ready"}
                      className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 border-2 border-[#111210] bg-[#1A4BFF] px-3 text-sm font-bold text-[#F6F3EC] transition-colors hover:bg-[#111210] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <LocateFixed className="h-4 w-4" aria-hidden="true" />
                      {locating ? "Finding location..." : "My location"}
                    </button>

                    {mainGateCoordinates ? (
                      <button
                        type="button"
                        onClick={handleMainGate}
                        disabled={isBusy || mapState !== "ready"}
                        className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#111210] bg-[#ECE7DC] px-3 text-sm font-bold text-[#111210] transition-colors hover:bg-[#FFD000] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Main gate
                      </button>
                    ) : null}
                  </div>
                  {locationError ? (
                    <p role="alert" className="mt-1.5 text-sm leading-snug text-[#B91C1C]">
                      {locationError}
                    </p>
                  ) : null}

                  <form onSubmit={handleManualAddressSubmit} className="mt-3">
                    <label
                      htmlFor="agent-run-manual-address"
                      className="block text-sm font-medium text-[#3A3D36]"
                    >
                      Or enter an address
                    </label>
                    <div className="mt-1.5 flex">
                      <input
                        id="agent-run-manual-address"
                        type="text"
                        value={manualAddress}
                        onChange={(e) => setManualAddress(e.target.value)}
                        placeholder="e.g. New Market, Bhopal"
                        disabled={isBusy || mapState !== "ready"}
                        className="min-h-11 w-full min-w-0 border border-[#111210] bg-white px-3 text-sm text-[#111210] placeholder:text-[#767A70] focus:outline-none focus:ring-2 focus:ring-[#1A4BFF] disabled:opacity-60"
                      />
                      <button
                        type="submit"
                        disabled={isBusy || mapState !== "ready"}
                        aria-label="Search starting address"
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center border border-l-0 border-[#111210] bg-[#111210] px-3.5 text-[#F6F3EC] transition-colors hover:bg-[#1A4BFF] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Search className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {geocoding ? (
                      <p className="mt-1.5 text-sm text-[#3A3D36]">Searching address...</p>
                    ) : null}
                    {addressError ? (
                      <p role="alert" className="mt-1.5 text-sm leading-snug text-[#B91C1C]">
                        {addressError}
                      </p>
                    ) : null}
                  </form>
                </>
              )}
            </div>

            {/* Distance & time summary above Preview route button */}
            <div className="mt-4 border-t border-[#111210]/15 pt-3">
              {routeData ? (
                <div
                  aria-live="polite"
                  className="mb-2.5 flex items-center justify-between text-sm font-bold text-[#111210]"
                >
                  <span className="text-[#1A4BFF]">Walking route</span>
                  <span>
                    {formatDistance(routeData.distanceMeters)} ·{" "}
                    {formatDuration(routeData.durationSeconds)}
                  </span>
                </div>
              ) : null}

              {routing ? (
                <p className="mb-2 text-sm text-[#3A3D36]">Calculating route...</p>
              ) : null}

              {routeError ? (
                <div className="mb-2">
                  <p role="alert" className="text-sm leading-snug text-[#B91C1C]">
                    {routeError}
                  </p>
                  {isTooFar ? (
                    <div className="mt-2">
                      <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#3A3D36]">
                        Try a nearby campus spot:
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {CAMPUS_CHECKPOINTS.filter(
                          (cp) => cp.verified && cp.type !== "destination",
                        ).map((cp) => (
                          <button
                            key={cp.id}
                            type="button"
                            onClick={() =>
                              void loadRoute(
                                { lat: cp.lat, lng: cp.lng },
                                cp.name,
                                mode,
                              )
                            }
                            className="inline-flex min-h-11 cursor-pointer items-center border border-[#111210] bg-[#ECE7DC] px-3 text-sm font-semibold text-[#111210] transition-colors hover:bg-[#FFD000]"
                          >
                            {cp.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <button
                type="button"
                onClick={handlePreviewRoute}
                disabled={!routeData || isBusy || mapState !== "ready"}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border-2 border-[#111210] bg-[#1A4BFF] px-4 text-sm font-bold uppercase tracking-[0.08em] text-[#F6F3EC] transition-colors hover:bg-[#111210] disabled:cursor-not-allowed disabled:bg-[#D5D0C5] disabled:text-[#5C6056]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Preview route
              </button>

              {!routeData && !routing ? (
                <p className="mt-1.5 text-sm text-[#5C6056]">
                  {originLabel
                    ? "Fix the issue above or change your starting point."
                    : "Choose a starting point to preview the route."}
                </p>
              ) : null}

              <a
                href={googleMapsUrlWithMode}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 text-sm font-semibold text-[#111210] underline underline-offset-4 hover:text-[#1A4BFF]"
              >
                Open live directions in Google Maps
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </aside>
        ) : null}

        {/* Stage 4 — Arrival card (compact bottom sheet at 360px leaving venue pin clear) */}
        {showArrivalCard && routeData && mapState === "ready" ? (
          <aside className="absolute bottom-2 left-2 right-2 z-20 max-h-[38dvh] overflow-y-auto border-2 border-[#111210] bg-[#F6F3EC]/95 p-3 backdrop-blur-sm md:bottom-auto md:left-4 md:right-auto md:top-24 md:w-[336px] md:p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#00A859]">
              Route checked. See you on 16 January.
            </p>
            <h3 className="mt-1 font-display text-lg font-bold tracking-tight sm:text-xl">
              {venueName}
            </h3>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#3A3D36]">
              Hall not yet announced
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#3A3D36]">{dateTimeLabel}</p>

            <div className="mt-2 flex items-center justify-between border-t border-[#111210]/15 pt-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#1A4BFF]">
                Walking route
              </span>
              <span className="font-mono text-xs font-bold text-[#111210]">
                {formatDistance(routeData.distanceMeters)} ·{" "}
                {formatDuration(routeData.durationSeconds)}
              </span>
            </div>

            {routeStoppedShort ? (
              <p className="mt-2 border-l-2 border-[#E6392E] pl-2 text-[11px] leading-snug text-[#262924]">
                The mapped route ends at the red dot (~
                {Math.round(routeData.endpointGapMeters)} m from LRC). Check the last
                stretch on Google Maps.
              </p>
            ) : null}

            {prefersReducedMotion() && matchedCheckpoints.length > 0 ? (
              <ul className="mt-2 space-y-1 border-t border-[#111210]/15 pt-2 text-[11px]">
                {matchedCheckpoints.map((cp) => (
                  <li key={cp.id} className="flex items-start gap-1.5 text-[#262924]">
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        cp.type === "gate"
                          ? "bg-[#1A4BFF]"
                          : cp.type === "landmark"
                            ? "bg-[#00A859]"
                            : cp.type === "caution"
                              ? "bg-[#FFD000]"
                              : "bg-[#E6392E]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-[#111210]">{cp.name}:</strong> {cp.message}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-2.5 flex gap-1.5">
              <a
                href={googleMapsUrlWithMode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 text-sm font-semibold text-[#111210] underline underline-offset-4 hover:text-[#1A4BFF]"
              >
                Open live directions in Google Maps
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleClearStart}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center border border-[#111210] bg-[#ECE7DC] px-3 text-sm font-bold text-[#111210] hover:bg-[#111210] hover:text-[#F6F3EC]"
              >
                Change
              </button>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
