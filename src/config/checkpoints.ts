export type CheckpointType = "gate" | "landmark" | "caution" | "destination";

export interface CampusCheckpoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: CheckpointType;
  /** Preview text shown during The Agent Run. Never imply live GPS tracking. */
  message: string;
  /** Only entries with verified: true are ever rendered on the map or timeline. */
  verified: boolean;
  /** Optional verified route stretch (only for type: "caution"). Colours that stretch yellow. */
  stretch?: {
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
  };
}

/**
 * Verified campus checkpoints for The Agent Run.
 * Only entries with `verified: true` are displayed, and only when the
 * calculated route passes within 40 m of their coordinates.
 */
export const CAMPUS_CHECKPOINTS: CampusCheckpoint[] = [
  {
    id: "main-gate",
    name: "MANIT Main Gate",
    lat: 23.220933,
    lng: 77.404044,
    type: "caution",
    message:
      "Preview: Reached MANIT! Legs, activate turbo — this slope didn't come to play.",
    verified: true,
  },
  {
    id: "main-campus-road",
    name: "MANIT Main Campus Rd",
    lat: 23.21822,
    lng: 77.404888,
    type: "landmark",
    message:
      "Preview: Checkpoint ahead! Pretend you totally know where the hall is and keep walking with confidence.",
    verified: true,
  },
  {
    id: "campus-entry",
    name: "Entry Checkpoint",
    lat: 23.217303,
    lng: 77.409962,
    type: "gate",
    message:
      "Preview: You are officially allowed to enter. Flash your best 'I'm a developer' smile.",
    verified: true,
  },
  {
    id: "lrc-destination",
    name: "LRC Building, MANIT Bhopal",
    lat: 23.216644,
    lng: 77.40933,
    type: "destination",
    message:
      "Preview: Touchdown at LRC Building! Your AI agent deserves a samosa.",
    verified: true,
  },
];
