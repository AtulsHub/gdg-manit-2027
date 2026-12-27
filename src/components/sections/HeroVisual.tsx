"use client";

import { useEffect, useRef } from "react";
import { Bot, Cpu, GitBranch, Layers, Sparkles, Terminal, Wrench } from "lucide-react";

/**
 * Keynote-grade orbital agent core with connected SVG workflow paths,
 * sleek floating HUD panels, and GPU-composited fine-pointer parallax.
 */
export function HeroVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const cardTopRef = useRef<HTMLDivElement>(null);
  const cardBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!mq.matches) return;

    const el = containerRef.current;
    if (!el) return;

    let rafId: number | null = null;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (orbRef.current) {
          orbRef.current.style.transform = `translate3d(${(nx * 16).toFixed(1)}px, ${(ny * 16).toFixed(1)}px, 0)`;
        }
        if (cardTopRef.current) {
          cardTopRef.current.style.transform = `translate3d(${(nx * -12).toFixed(1)}px, ${(ny * -9).toFixed(1)}px, 0)`;
        }
        if (cardBottomRef.current) {
          cardBottomRef.current.style.transform = `translate3d(${(nx * 20).toFixed(1)}px, ${(ny * 12).toFixed(1)}px, 0)`;
        }
      });
    };

    const onLeave = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (orbRef.current) orbRef.current.style.transform = "";
      if (cardTopRef.current) cardTopRef.current.style.transform = "";
      if (cardBottomRef.current) cardBottomRef.current.style.transform = "";
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Illustration of an autonomous AI agent connected to reasoning, planning, tools, and execution nodes"
      className="relative mx-auto flex min-h-[420px] w-full max-w-[540px] items-center justify-center sm:min-h-[480px]"
    >
      {/* Multi-layered aurora halo */}
      <div
        aria-hidden="true"
        className="animate-pulse-glow pointer-events-none absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.42)_0%,rgba(139,92,246,0.28)_42%,rgba(34,211,238,0.12)_68%,transparent_76%)] blur-3xl sm:h-96 sm:w-96"
      />

      {/* Outer slow-rotating precision ring */}
      <div
        aria-hidden="true"
        className="animate-orbit-slow pointer-events-none absolute h-[310px] w-[310px] rounded-full border border-dashed border-blue-400/20 sm:h-[360px] sm:w-[360px]"
      >
        <span className="absolute top-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.95)]" />
        <span className="absolute right-0 bottom-1/4 h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.9)]" />
      </div>

      {/* Inner counter-rotating ring */}
      <div
        aria-hidden="true"
        className="animate-orbit-reverse pointer-events-none absolute h-[225px] w-[225px] rounded-full border border-violet-400/20 sm:h-[256px] sm:w-[256px]"
      >
        <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-blue-400 shadow-[0_0_14px_rgba(96,165,250,0.95)]" />
      </div>

      {/* Connected workflow SVG graph */}
      <svg
        viewBox="0 0 480 420"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="edge-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path
          d="M240 210 C175 162, 132 124, 86 92"
          stroke="url(#edge-grad)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          className="animate-dash-flow"
        />
        <path
          d="M240 210 C306 156, 344 126, 392 104"
          stroke="url(#edge-grad)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          className="animate-dash-flow"
        />
        <path
          d="M240 210 C172 258, 128 286, 82 314"
          stroke="url(#edge-grad)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          className="animate-dash-flow"
        />
        <path
          d="M240 210 C308 260, 348 288, 390 322"
          stroke="url(#edge-grad)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          className="animate-dash-flow"
        />
      </svg>

      {/* Center Agent Core Orb */}
      <div
        ref={orbRef}
        className="relative z-10 transition-transform duration-200 ease-out"
      >
        <div className="animate-float-slow relative flex h-36 w-36 items-center justify-center rounded-full border border-cyan-300/35 bg-gradient-to-br from-blue-950/95 via-[#0c1430] to-violet-950/95 shadow-[0_0_80px_-10px_rgba(59,130,246,0.65),0_1px_0_0_rgba(255,255,255,0.22)_inset] sm:h-42 sm:w-42">
          <div className="absolute inset-2 rounded-full border border-white/10" />
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border border-blue-300/35 bg-[radial-gradient(circle_at_30%_25%,rgba(125,211,252,0.28),rgba(99,102,241,0.18)_60%,rgba(15,23,42,0.6)_100%)] backdrop-blur-md sm:h-28 sm:w-28">
            <Bot className="h-10 w-10 text-cyan-200 drop-shadow-[0_0_12px_rgba(34,211,238,0.65)]" aria-hidden="true" />
            <span className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-blue-100">
              Agent Core
            </span>
          </div>
        </div>
      </div>

      {/* Node pills */}
      <div className="glass-surface absolute top-[14%] left-[2%] z-20 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-slate-100 sm:left-[4%]">
        <Cpu className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
        <span>Reason</span>
      </div>

      <div className="glass-surface absolute top-[16%] right-[1%] z-20 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-slate-100 sm:right-[2%]">
        <GitBranch className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
        <span>Plan</span>
      </div>

      <div className="glass-surface absolute bottom-[18%] left-[2%] z-20 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-slate-100 sm:left-[4%]">
        <Wrench className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
        <span>Tool Use</span>
      </div>

      <div className="glass-surface absolute bottom-[8%] left-[18%] z-20 hidden items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-slate-200 sm:flex">
        <Layers className="h-3 w-3 text-emerald-300" aria-hidden="true" />
        <span>Memory</span>
      </div>

      {/* Floating code snippet HUD */}
      <div
        ref={cardTopRef}
        className="glass-surface absolute top-[1%] right-[10%] z-20 hidden w-56 rounded-2xl p-3.5 text-[10px] transition-transform duration-200 ease-out sm:block"
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px]">
            <Terminal className="h-3 w-3 text-cyan-300" />
            agent.graph.ts
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[9px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            active
          </span>
        </div>
        <pre className="mt-2.5 overflow-hidden font-mono leading-relaxed text-slate-200">
          <span className="text-violet-300">const</span> state ={" "}
          <span className="text-cyan-300">await</span> agent.plan(goal);
          {"\n"}
          <span className="text-violet-300">while</span> (!state.done) {"{"}
          {"\n  "}
          <span className="text-blue-300">await</span> agent.act(tools);
          {"\n}"}
        </pre>
      </div>

      {/* Floating execution trace HUD */}
      <div
        ref={cardBottomRef}
        className="glass-surface absolute right-[1%] bottom-[5%] z-20 w-56 rounded-2xl p-3.5 transition-transform duration-200 ease-out sm:right-[3%]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>Execution Trace</span>
          </div>
          <span className="rounded-md bg-blue-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-blue-200">
            LOOP
          </span>
        </div>
        <div className="mt-2.5 space-y-2 font-mono text-[10px] text-slate-300">
          <div className="flex items-center justify-between">
            <span>01. Frame goal</span>
            <span className="text-emerald-300">done</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-blue-400 to-cyan-300" />
          </div>
          <div className="flex items-center justify-between">
            <span>02. Call tool API</span>
            <span className="text-cyan-300">running</span>
          </div>
          <div className="flex items-center justify-between">
            <span>03. Evaluate &amp; adapt</span>
            <span className="text-violet-300">queued</span>
          </div>
        </div>
      </div>
    </div>
  );
}
