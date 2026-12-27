"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
  phase: number;
  hue: "blue" | "violet" | "cyan";
}

function buildFibonacciSphere(count: number): Vec3[] {
  const pts: Vec3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const hue: Vec3["hue"] =
      i % 5 === 0 ? "cyan" : i % 2 === 0 ? "blue" : "violet";
    pts.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      phase: (i * 0.618) % (Math.PI * 2),
      hue,
    });
  }
  return pts;
}

const NODE_RGB: Record<Vec3["hue"], [number, number, number]> = {
  blue: [96, 165, 250],
  violet: [167, 139, 250],
  cyan: [34, 211, 238],
};

/**
 * Seamless 3D-projected luminous neural orb with synaptic filaments and orbital arcs.
 * Runs at 60fps on Canvas 2D with zero heavy 3D bundle, DPR capped at 1.5,
 * paused offscreen & on hidden tabs, and renders a crisp static frame under reduced motion.
 */
export function AgentOrbCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    let width = 0;
    let height = 0;
    let radius = 0;
    let points: Vec3[] = [];
    let rafId: number | null = null;
    let isInView = true;
    let isVisible = !document.hidden;

    let rotY = 0.4;
    const rotX = 0.24;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let smoothTiltX = 0;
    let smoothTiltY = 0;

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(280, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      radius = Math.min(width, height) * 0.36;
      const isMobile = window.innerWidth < 768;
      points = buildFibonacciSphere(isMobile ? 120 : 210);
    };

    const drawRing = (
      cx: number,
      cy: number,
      ringR: number,
      tiltX: number,
      tiltZ: number,
      stroke: string,
      lineWidth: number,
      pulseOffset: number,
      time: number,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltZ);
      ctx.beginPath();
      const ry = ringR * Math.cos(tiltX);
      ctx.ellipse(0, 0, ringR, Math.max(12, Math.abs(ry)), 0, 0, Math.PI * 2);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      // Travelling luminous signal dot on the ring
      const angle = time * 0.48 + pulseOffset;
      const px = Math.cos(angle) * ringR;
      const py = Math.sin(angle) * Math.max(12, Math.abs(ry));
      const g = ctx.createRadialGradient(px, py, 0, px, py, 10);
      g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      g.addColorStop(0.35, "rgba(34, 211, 238, 0.7)");
      g.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;

      // Volumetric core illumination
      const breathe = 1 + Math.sin(timeSec * 0.75) * 0.04;
      const halo = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.04,
        cx,
        cy,
        radius * 1.48 * breathe,
      );
      halo.addColorStop(0, "rgba(191, 219, 254, 0.42)");
      halo.addColorStop(0.18, "rgba(96, 165, 250, 0.30)");
      halo.addColorStop(0.42, "rgba(139, 92, 246, 0.18)");
      halo.addColorStop(0.68, "rgba(34, 211, 238, 0.07)");
      halo.addColorStop(1, "rgba(2, 4, 10, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Atmospheric subtle inner core
      const core = ctx.createRadialGradient(
        cx - radius * 0.16,
        cy - radius * 0.18,
        0,
        cx,
        cy,
        radius * 0.76,
      );
      core.addColorStop(0, "rgba(224, 242, 254, 0.5)");
      core.addColorStop(0.28, "rgba(59, 130, 246, 0.25)");
      core.addColorStop(0.65, "rgba(99, 102, 241, 0.12)");
      core.addColorStop(1, "rgba(2, 4, 10, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.76, 0, Math.PI * 2);
      ctx.fill();

      // Tilted orbital streams
      drawRing(
        cx,
        cy,
        radius * 1.24,
        1.16,
        -0.38 + smoothTiltY * 0.15,
        "rgba(96, 165, 250, 0.22)",
        1,
        0.2,
        timeSec,
      );
      drawRing(
        cx,
        cy,
        radius * 1.38,
        1.08,
        0.48 + smoothTiltX * 0.12,
        "rgba(167, 139, 250, 0.18)",
        1,
        2.4,
        -timeSec * 0.75,
      );
      drawRing(
        cx,
        cy,
        radius * 1.12,
        1.26,
        0.08,
        "rgba(34, 211, 238, 0.16)",
        0.9,
        4.1,
        timeSec * 1.15,
      );

      // Project 3D Fibonacci sphere points
      const cosY = Math.cos(rotY + smoothTiltX);
      const sinY = Math.sin(rotY + smoothTiltX);
      const cosX = Math.cos(rotX + smoothTiltY);
      const sinX = Math.sin(rotX + smoothTiltY);

      const projected: Array<{
        sx: number;
        sy: number;
        z: number;
        scale: number;
        hue: Vec3["hue"];
        phase: number;
      }> = [];

      const focal = 3.2;
      for (let i = 0; i < points.length; i++) {
        const p = points[i]!;
        const wave = 1 + Math.sin(timeSec * 1.4 + p.phase) * 0.032;
        const x0 = p.x * wave;
        const y0 = p.y * wave;
        const z0 = p.z * wave;

        // Rotate Y then X
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const scale = focal / (focal - z2);
        projected.push({
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          scale,
          hue: p.hue,
          phase: p.phase,
        });
      }

      // Synaptic filaments between nearby front-facing nodes
      const maxDist = radius * 0.34;
      const maxDistSq = maxDist * maxDist;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i]!;
        if (a.z < -0.18) continue;
        let links = 0;
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j]!;
          if (b.z < -0.18) continue;
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDistSq) {
            const depthAlpha = Math.max(0, (a.z + b.z) * 0.5 + 0.55) * 0.24;
            const distAlpha = 1 - dSq / maxDistSq;
            const alpha = depthAlpha * distAlpha;
            const rgb = NODE_RGB[a.hue];
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
            links++;
            if (links >= 3) break;
          }
        }
      }

      // Depth-sorted luminous nodes
      projected.sort((a, b) => a.z - b.z);
      for (let i = 0; i < projected.length; i++) {
        const n = projected[i]!;
        const depth = Math.max(0.08, Math.min(1, (n.z + 1.05) / 2.05));
        const rgb = NODE_RGB[n.hue];
        const r = (1.1 + depth * 1.9) * n.scale * 0.92;
        const alpha = 0.16 + depth * 0.82;

        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.fill();

        if (depth > 0.84) {
          ctx.beginPath();
          ctx.arc(n.sx, n.sy, r * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.14)`;
          ctx.fill();
        }
      }
    };

    const tick = (nowMs: number) => {
      if (!isInView || !isVisible) {
        rafId = null;
        return;
      }
      const t = nowMs * 0.001;
      rotY += 0.0024;
      smoothTiltX += (targetTiltX - smoothTiltX) * 0.05;
      smoothTiltY += (targetTiltY - smoothTiltY) * 0.05;
      renderFrame(t);
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reducedMotion) {
        renderFrame(1.2);
        return;
      }
      if (isInView && isVisible && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    setup();
    start();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) start();
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) start();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetTiltX = nx * 0.42;
      targetTiltY = ny * 0.28;
    };

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setup();
        if (reducedMotion) renderFrame(1.2);
      }, 160);
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full select-none"
    />
  );
}
