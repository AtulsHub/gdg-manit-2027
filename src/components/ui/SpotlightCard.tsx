"use client";

import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
}

/**
 * Fine-pointer-only cursor spotlight and subtle 3D tilt.
 * Updates CSS variables & GPU transform inside requestAnimationFrame with zero React re-renders.
 */
export function SpotlightCard({
  children,
  className,
  enableTilt = true,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const finePointerRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => {
      finePointerRef.current = mq.matches;
    };
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!finePointerRef.current || !cardRef.current) return;
      const el = cardRef.current;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty("--spot-x", `${x}px`);
        el.style.setProperty("--spot-y", `${y}px`);
        el.style.setProperty("--spot-opacity", "1");

        if (enableTilt && rect.width > 0 && rect.height > 0) {
          const rx = ((y - rect.height / 2) / (rect.height / 2)) * -3;
          const ry = ((x - rect.width / 2) / (rect.width / 2)) * 3;
          el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -2px, 0)`;
        }
      });
    },
    [enableTilt],
  );

  const handlePointerLeave = useCallback(() => {
    if (!cardRef.current) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const el = cardRef.current;
    el.style.setProperty("--spot-opacity", "0");
    el.style.transform = "";
  }, []);

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "spotlight-card overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]/80 shadow-[var(--shadow-card)]",
        className,
      )}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
