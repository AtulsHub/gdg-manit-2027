"use client";

import { useEffect, useRef } from "react";
import { create3DRobotController, type AgentRun3DRobotController } from "./agentRun3DLayer";

/**
 * Displays the 3D GDG robot waving hello and pointing toward the start-location
 * panel when /agent-run opens and no starting point has been chosen yet.
 */
export function AgentWelcomeGuide() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<AgentRun3DRobotController | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    try {
      const ctrl = create3DRobotController();
      ctrl.updateState({
        isMoving: false,
        // Angle slightly toward the start panel on the left (desktop) / bottom (mobile)
        headingDeg: 18,
        cameraBearingDeg: 0,
        leanDeg: -5,
        hop: 0,
      });
      host.appendChild(ctrl.element);
      ctrlRef.current = ctrl;
    } catch {
      // Leave empty safely if WebGL is unavailable.
    }

    return () => {
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute left-1/2 top-4 z-20 flex -translate-x-1/2 flex-col items-center md:left-[396px] md:top-10 md:translate-x-0 md:items-start"
    >
      <div className="map-bubble-enter max-w-[230px] border-2 border-[#111210] bg-[#FFD000] px-3.5 py-2 text-center text-xs font-bold leading-snug text-[#111210] shadow-[4px_4px_0_#111210] md:text-left md:text-sm">
        <span className="md:hidden">Hi! Pick your start below ↓</span>
        <span className="hidden md:inline">← Hi! Pick where you&apos;re starting from!</span>
      </div>
      <div
        ref={hostRef}
        className="mt-1 flex h-[128px] w-[128px] items-center justify-center"
      />
    </div>
  );
}
