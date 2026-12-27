"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Code2,
  GitBranch,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Workflow,
} from "lucide-react";
import type { ProjectsConfig } from "@/config/schema";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";

/* ── 1. AI Research Assistant — Interactive Knowledge Graph ── */
function ResearchLab() {
  const nodes = [
    {
      id: "query",
      label: "Query",
      x: 16,
      y: 50,
      color: "#4285F4",
      trace: "Decomposed into 3 targeted sub-questions.",
      output: "Sub-queries: [agentic memory, tool schemas, eval loops]",
    },
    {
      id: "discover",
      label: "Sources",
      x: 42,
      y: 26,
      color: "#34A853",
      trace: "Fetched 6 primary papers & official docs.",
      output: "Ranked by recency, technical depth, and primary authority.",
    },
    {
      id: "verify",
      label: "Citations",
      x: 64,
      y: 72,
      color: "#FBBC05",
      trace: "Cross-checked claims against source spans.",
      output: "5/6 claims grounded verbatim • 1 flagged for review.",
    },
    {
      id: "synth",
      label: "Synthesis",
      x: 86,
      y: 44,
      color: "#EA4335",
      trace: "Merged verified notes into structured brief.",
      output: "Brief ready with inline citations & confidence markers.",
    },
  ];
  const [active, setActive] = useState(nodes[0]!);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="relative h-56 w-full overflow-hidden rounded-xl border border-white/10 bg-[#040814]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M16 50 Q30 34 42 26" stroke="#4285F4" strokeWidth="0.6" strokeOpacity="0.65" fill="none" />
          <path d="M42 26 Q54 48 64 72" stroke="#34A853" strokeWidth="0.6" strokeOpacity="0.65" fill="none" />
          <path d="M64 72 Q76 58 86 44" stroke="#FBBC05" strokeWidth="0.6" strokeOpacity="0.65" fill="none" />
          <path d="M16 50 Q52 46 86 44" stroke="#EA4335" strokeWidth="0.4" strokeDasharray="2 2" strokeOpacity="0.45" fill="none" />
        </svg>
        {nodes.map((node) => {
          const isSelected = active.id === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActive(node)}
              onMouseEnter={() => setActive(node)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all duration-200",
                isSelected
                  ? "scale-110 border-white bg-slate-900 text-white shadow-[0_0_24px_-4px_rgba(66,133,244,0.8)]"
                  : "border-white/20 bg-slate-950/90 text-slate-300 hover:border-white/60",
              )}
            >
              <span
                className="mr-1.5 inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: node.color }}
              />
              {node.label}
            </button>
          );
        })}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 font-mono text-xs">
        <p className="text-[#8ab4f8]">TRACE // {active.label.toUpperCase()}</p>
        <p className="mt-1.5 text-slate-200">{active.trace}</p>
        <p className="mt-2 text-emerald-300">{active.output}</p>
      </div>
    </div>
  );
}

/* ── 2. Autonomous Task Planner — Interactive Decision Tree ── */
function PlannerLab() {
  const [done, setDone] = useState<Record<string, boolean>>({
    scope: true,
    schema: false,
    api: false,
    verify: false,
  });

  const tasks = [
    { id: "scope", label: "Define goal & constraints", dep: "Root" },
    { id: "schema", label: "Generate typed output schema", dep: "Needs: Goal" },
    { id: "api", label: "Wire external search & tool API", dep: "Needs: Schema" },
    { id: "verify", label: "Run self-check & fallback plan", dep: "Needs: API" },
  ];
  const completedCount = Object.values(done).filter(Boolean).length;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#040814] p-4">
        <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-[#FBBC05]">
            <GitBranch className="h-3.5 w-3.5" /> Interactive Plan Tree
          </span>
          <span>
            {completedCount}/{tasks.length} complete
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4285F4] via-[#FBBC05] to-[#34A853] transition-all duration-300"
            style={{ width: `${(completedCount / tasks.length) * 100}%` }}
          />
        </div>
        <ul className="space-y-2 pt-1">
          {tasks.map((t) => {
            const checked = Boolean(done[t.id]);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() =>
                    setDone((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                  }
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition",
                    checked
                      ? "border-[#34A853]/45 bg-[#34A853]/10 text-emerald-200"
                      : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2
                      className={cn(
                        "h-3.5 w-3.5",
                        checked ? "text-[#34A853]" : "text-slate-600",
                      )}
                    />
                    <span className={checked ? "line-through opacity-80" : ""}>
                      {t.label}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {t.dep}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="font-mono text-xs text-slate-400">
        {completedCount === tasks.length
          ? "✓ All milestones verified — autonomous plan complete."
          : "Click any milestone to simulate execution & replanning."}
      </p>
    </div>
  );
}

/* ── 3. AI Coding Assistant — Interactive Code Workspace ── */
function CodingLab() {
  const [step, setStep] = useState<"patch" | "test" | "summary">("patch");
  const views = {
    patch: {
      file: "agent.tool.ts",
      code: `+ export function validateInput(raw: unknown) {\n+   const parsed = toolSchema.safeParse(raw);\n+   if (!parsed.success) return { retry: true };\n+   return { retry: false, data: parsed.data };\n+ }`,
      note: "Generated type-safe validation guard before tool call.",
    },
    test: {
      file: "terminal — vitest",
      code: `✓ rejects malformed JSON payload (4ms)\n✓ triggers retry branch on missing field (2ms)\n✓ passes valid structured arguments (1ms)\n\nTests  3 passed (3)`,
      note: "Executed unit tests locally to verify patch behavior.",
    },
    summary: {
      file: "pr-summary.md",
      code: `Summary:\n• Added Zod validation to tool dispatcher\n• Prevented silent runtime crashes\n• Verified with 3 targeted unit tests`,
      note: "Ready for human review with concise diff explanation.",
    },
  };
  const current = views[step];

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#040814]">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
          <div className="flex gap-1.5">
            {(["patch", "test", "summary"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setStep(k)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-mono text-[11px] capitalize transition",
                  step === k
                    ? "bg-[#4285F4]/25 text-[#8ab4f8]"
                    : "text-slate-400 hover:text-white",
                )}
              >
                {k}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
            <Terminal className="h-3 w-3 text-[#34A853]" />
            {current.file}
          </span>
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-slate-200">
          {current.code}
        </pre>
      </div>
      <p className="inline-flex items-center gap-2 font-mono text-xs text-slate-300">
        <Code2 className="h-3.5 w-3.5 text-[#4285F4]" />
        {current.note}
      </p>
    </div>
  );
}

/* ── 4. Workflow Automation — Interactive Live Pipeline ── */
function AutomationLab() {
  const steps = ["Trigger", "Classify", "Call API", "Approve", "Sync"];
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);

  const run = () => {
    if (running) return;
    setRunning(true);
    setStage(0);
    steps.forEach((_, idx) => {
      window.setTimeout(() => {
        setStage(idx);
        if (idx === steps.length - 1) setRunning(false);
      }, idx * 420);
    });
  };

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="rounded-xl border border-white/10 bg-[#040814] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {steps.map((s, idx) => (
            <div key={s} className="flex items-center gap-2">
              <span
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all duration-300",
                  idx <= stage
                    ? "border-[#4285F4] bg-[#4285F4]/20 text-white"
                    : "border-white/10 text-slate-500",
                )}
              >
                {s}
              </span>
              {idx < steps.length - 1 ? (
                <span className="h-px w-3 bg-slate-700" aria-hidden="true" />
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={run}
            disabled={running}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#4285F4] px-3.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            <Play className="h-3 w-3" /> {running ? "Running..." : "Run Pipeline"}
          </button>
          <button
            type="button"
            onClick={() => setStage(0)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-white/15 px-3 text-xs text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>
      <p className="inline-flex items-center gap-2 font-mono text-xs text-emerald-300">
        <Workflow className="h-3.5 w-3.5" />
        Active node: {steps[stage]} ({stage + 1}/{steps.length})
      </p>
    </div>
  );
}

/* ── 5. Multi-Agent Collaboration — Interactive Crew Mesh ── */
function MultiAgentLab() {
  const agents = [
    {
      id: "supervisor",
      role: "Supervisor",
      color: "#4285F4",
      msg: "Delegated research & prototype tasks with shared deadline.",
    },
    {
      id: "researcher",
      role: "Researcher",
      color: "#34A853",
      msg: "Shared 4 verified references into common state memory.",
    },
    {
      id: "builder",
      role: "Builder",
      color: "#FBBC05",
      msg: "Implemented working workflow graph from spec.",
    },
    {
      id: "critic",
      role: "Critic",
      color: "#EA4335",
      msg: "Caught edge case in error handling & approved final pass.",
    },
  ];
  const [selected, setSelected] = useState(agents[0]!);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#040814] p-4">
        {agents.map((a) => {
          const active = a.id === selected.id;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelected(a)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border p-3 text-left transition",
                active
                  ? "border-white/50 bg-white/[0.08] text-white"
                  : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25",
              )}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${a.color}22`, color: a.color }}
              >
                <Bot className="h-4 w-4" />
              </span>
              <span className="font-mono text-xs font-semibold">{a.role}</span>
            </button>
          );
        })}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 font-mono text-xs">
        <p style={{ color: selected.color }}>
          HANDOFF // {selected.role.toUpperCase()}
        </p>
        <p className="mt-1.5 text-slate-200">{selected.msg}</p>
      </div>
    </div>
  );
}

const LAB_VISUAL: Record<string, () => React.ReactElement> = {
  research: ResearchLab,
  planner: PlannerLab,
  coding: CodingLab,
  automation: AutomationLab,
  "multi-agent": MultiAgentLab,
};

/**
 * THE AGENT LAB — Interactive Project Showcase where every sample idea
 * has its own distinct functional metaphor.
 */
export function ProjectsSection({ projects }: { projects: ProjectsConfig }) {
  const [activeId, setActiveId] = useState(projects.items[0]?.id ?? "");
  const current =
    projects.items.find((p) => p.id === activeId) ?? projects.items[0];
  const LabView = current
    ? (LAB_VISUAL[current.localPlaceholder] ?? ResearchLab)
    : ResearchLab;

  return (
    <section
      id="projects"
      className="section-y relative border-t border-[var(--color-rule)]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeader
          eyebrow="The Agent Lab"
          title="Explore Interactive Agent Systems"
          description={projects.note}
          badge={projects.isSampleIdeas ? "Sample Ideas" : undefined}
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Interactive selector list */}
          <div
            role="tablist"
            aria-label="Agent Lab project demos"
            className="flex flex-col divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] lg:col-span-5"
          >
            {projects.items.map((project, idx) => {
              const isSelected = project.id === current?.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(project.id)}
                  className={cn(
                    "group flex items-start justify-between gap-4 py-5 text-left transition-colors",
                    isSelected
                      ? "text-white"
                      : "text-slate-400 hover:text-slate-100",
                  )}
                >
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#8ab4f8]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3
                      className={cn(
                        "mt-1 font-display text-xl font-semibold transition-transform duration-200",
                        isSelected && "translate-x-1 text-white",
                      )}
                    >
                      {project.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                      {project.description}
                    </p>
                  </div>
                  <Sparkles
                    className={cn(
                      "mt-5 h-4 w-4 shrink-0 transition-opacity",
                      isSelected
                        ? "text-[#FBBC05] opacity-100"
                        : "opacity-0 group-hover:opacity-40",
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Dedicated interactive lab stage */}
          <div className="lg:col-span-7">
            {current ? (
              <div className="glass-surface flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                        Interactive Sandbox
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                        {current.title}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-[#34A853]">
                      {current.technologies.slice(0, 2).join(" · ")}
                    </span>
                  </div>

                  <div className="mt-6">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={current.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <LabView />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {current.demoUrl || current.repoUrl ? (
                  <div className="mt-6 flex flex-wrap gap-6 border-t border-white/10 pt-4 text-sm">
                    {current.demoUrl ? (
                      <a
                        href={current.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline min-h-11 text-[#8ab4f8]"
                      >
                        Live Demo <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : null}
                    {current.repoUrl ? (
                      <a
                        href={current.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline min-h-11 text-slate-200"
                      >
                        Repository <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
