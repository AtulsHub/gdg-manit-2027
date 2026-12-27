"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { X } from "lucide-react";

type MascotForm = "wave" | "think" | "coding" | "jumping";

interface FormMeta {
  src: string;
  alt: string;
  label: string;
  glow: string;
}

const FORMS: Record<MascotForm, FormMeta> = {
  wave: {
    src: "/mascot/gdg-mascot.png?v=2",
    alt: "GDG MANIT mascot waving hello",
    label: "Wave",
    glow: "rgba(56,189,248,0.32)",
  },
  think: {
    src: "/mascot/gdg-mascot-thinking.png",
    alt: "GDG MANIT mascot thinking with a glowing lightbulb",
    label: "Think",
    glow: "rgba(250,204,21,0.28)",
  },
  coding: {
    src: "/mascot/gdg-mascot-coding.png",
    alt: "GDG MANIT mascot coding on a silver laptop",
    label: "Code",
    glow: "rgba(96,165,250,0.34)",
  },
  jumping: {
    src: "/mascot/gdg-mascot-jumping.png",
    alt: "GDG MANIT mascot jumping joyfully in celebration",
    label: "Celebrate",
    glow: "rgba(167,139,250,0.34)",
  },
};

const FORM_ORDER: MascotForm[] = ["wave", "think", "coding", "jumping"];

const SECTION_LINES: Array<{ id: string; text: string; form: MascotForm }> = [
  { id: "top", text: "Hi there! Welcome to the GDG MANIT Agentic AI Workshop!", form: "wave" },
  { id: "about", text: "Agents don't just chat — they reason & act!", form: "think" },
  { id: "why-attend", text: "8 great reasons to build with us!", form: "jumping" },
  { id: "journey", text: "12 modules — scroll sideways to explore!", form: "coding" },
  { id: "experience", text: "Live demos + hands-on coding ahead!", form: "coding" },
  { id: "projects", text: "Check out these cool agent build ideas!", form: "think" },
  { id: "speakers", text: "Speaker lineup announcing soon!", form: "wave" },
  { id: "schedule", text: "Timings are TBA — stay tuned!", form: "think" },
  { id: "audience", text: "Beginners welcome! No AI experience needed.", form: "wave" },
  { id: "prepare", text: "Bring your laptop — checklist TBA!", form: "coding" },
  { id: "register", text: "Ready to build the future of AI?", form: "jumping" },
  { id: "sponsors", text: "Community support makes it possible!", form: "jumping" },
  { id: "faq", text: "Got questions? Click any FAQ!", form: "think" },
  { id: "contact", text: "See you at GDG on Campus MANIT!", form: "wave" },
];

const CLICK_LINES: Record<MascotForm, string> = {
  wave: "Hello World from GDG MANIT!",
  think: "Hmm... what agent should we build first?",
  coding: "Writing autonomous agent loops live!",
  jumping: "Woohoo! Let's build the future of AI!",
};

const DROP_LINES = [
  "Whoa, nice spot!",
  "Thanks for the ride!",
  "Ooh, great view from here!",
  "I like it over here!",
];

export function FloatingMascot() {
  const prefersReducedMotion = useReducedMotion();
  const mascotBoxRef = useRef<HTMLDivElement>(null);
  const wasDraggedRef = useRef(false);
  const userMovedRef = useRef(false);
  const lastDockedRef = useRef<"hero" | "corner" | null>(null);

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const [constraints, setConstraints] = useState({
    top: -400,
    left: -400,
    right: 0,
    bottom: 0,
  });

  const getHeroOffset = useCallback(() => {
    const el = mascotBoxRef.current;
    if (!el || window.innerWidth < 1024) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const margin = 24;
    // Target spot: slightly higher up, cleanly beside "FUTURE" / above "AGENTIC AI"
    const targetLeft = Math.round(window.innerWidth * 0.42);
    const targetTop = Math.round(window.innerHeight * 0.09);
    const baseLeft = window.innerWidth - margin - rect.width;
    const baseTop = window.innerHeight - margin - rect.height;
    return {
      x: Math.min(0, Math.max(-Math.max(0, baseLeft - margin), targetLeft - baseLeft)),
      y: Math.min(0, Math.max(-Math.max(0, baseTop - margin), targetTop - baseTop)),
    };
  }, []);

  const updateBounds = useCallback(() => {
    const el = mascotBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = window.innerWidth < 640 ? 12 : 24;
    const maxLeft = -Math.max(0, window.innerWidth - rect.width - margin * 2);
    const maxTop = -Math.max(0, window.innerHeight - rect.height - margin * 2);

    const next = { top: maxTop, left: maxLeft, right: 0, bottom: 0 };
    setConstraints(next);

    // Clamp current position strictly inside the visible screen
    const cx = dragX.get();
    const cy = dragY.get();
    if (cx < next.left) dragX.set(next.left);
    if (cx > next.right) dragX.set(next.right);
    if (cy < next.top) dragY.set(next.top);
    if (cy > next.bottom) dragY.set(next.bottom);
  }, [dragX, dragY]);

  useEffect(() => {
    updateBounds();
    window.addEventListener("resize", updateBounds, { passive: true });
    return () => window.removeEventListener("resize", updateBounds);
  }, [updateBounds]);

  // Smooth hero dock -> bottom-right corner migration on scroll
  useEffect(() => {
    const moveTo = (target: { x: number; y: number }, instant: boolean) => {
      if (instant || prefersReducedMotion) {
        dragX.set(target.x);
        dragY.set(target.y);
      } else {
        animate(dragX, target.x, { type: "spring", stiffness: 115, damping: 20 });
        animate(dragY, target.y, { type: "spring", stiffness: 115, damping: 20 });
      }
    };

    const syncDock = (instant = false) => {
      if (userMovedRef.current) return;
      const shouldBeHero = window.innerWidth >= 1024 && window.scrollY < 110;
      const nextDock = shouldBeHero ? "hero" : "corner";
      if (lastDockedRef.current === nextDock && !instant) return;
      lastDockedRef.current = nextDock;
      moveTo(shouldBeHero ? getHeroOffset() : { x: 0, y: 0 }, instant);
    };

    // Place immediately at hero spot on initial page load
    const rafId = window.requestAnimationFrame(() => syncDock(true));
    const onScroll = () => syncDock(false);
    const onResize = () => syncDock(true);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [dragX, dragY, getHeroOffset, prefersReducedMotion]);

  const [form, setForm] = useState<MascotForm>("wave");
  const [text, setText] = useState(SECTION_LINES[0]!.text);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dropCount, setDropCount] = useState(0);
  const [morphKey, setMorphKey] = useState(0);

  useEffect(() => {
    const id = window.requestAnimationFrame(updateBounds);
    return () => window.cancelAnimationFrame(id);
  }, [bubbleOpen, text, updateBounds]);

  // Blinking only on the original waving face where eyelid alignment matches
  const [blinkLeft, setBlinkLeft] = useState(false);
  const [blinkRight, setBlinkRight] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || form !== "wave") {
      setBlinkLeft(false);
      setBlinkRight(false);
      return;
    }
    let timeoutId: number;
    let closeTimerId: number;

    const scheduleBlink = () => {
      timeoutId = window.setTimeout(() => {
        const doWink = Math.random() < 0.3;
        setBlinkLeft(true);
        setBlinkRight(!doWink);
        closeTimerId = window.setTimeout(() => {
          setBlinkLeft(false);
          setBlinkRight(false);
          scheduleBlink();
        }, doWink ? 260 : 140);
      }, 2600 + Math.random() * 2400);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(closeTimerId);
    };
  }, [prefersReducedMotion, form]);

  const triggerMorph = (nextForm: MascotForm, nextText?: string) => {
    setForm(nextForm);
    setMorphKey((k) => k + 1);
    if (nextText) setText(nextText);
  };

  // Gentle auto-morph cycle so the mascot transforms organically over time
  useEffect(() => {
    if (prefersReducedMotion || isDragging) return;
    const interval = window.setInterval(() => {
      setForm((prev) => {
        const idx = FORM_ORDER.indexOf(prev);
        const next = FORM_ORDER[(idx + 1) % FORM_ORDER.length]!;
        setMorphKey((k) => k + 1);
        return next;
      });
    }, 8500);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, isDragging]);

  // React to currently visible section
  useEffect(() => {
    const els = SECTION_LINES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (!top?.target?.id) return;
        const match = SECTION_LINES.find((s) => s.id === top.target.id);
        if (match) {
          setText(match.text);
          setForm((prev) => {
            if (prev !== match.form) setMorphKey((k) => k + 1);
            return match.form;
          });
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.15, 0.4] },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    if (wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }
    const nextForm = FORM_ORDER[(FORM_ORDER.indexOf(form) + 1) % FORM_ORDER.length]!;
    triggerMorph(nextForm, CLICK_LINES[nextForm]);
    setBubbleOpen(true);
  };

  const meta = FORMS[form];

  // Subtle living motion matching each full-body pose
  const getIdleMotion = () => {
    if (prefersReducedMotion) return undefined;
    if (isDragging) {
      return {
        scale: 1.07,
        rotate: [-5, 5, -5],
        transition: {
          scale: { duration: 0.14 },
          rotate: { duration: 0.75, repeat: Infinity, ease: "easeInOut" as const },
        },
      };
    }

    switch (form) {
      case "jumping":
        return {
          y: [0, -22, 0, -10, 0],
          scaleY: [1, 1.07, 0.92, 1.04, 1],
          scaleX: [1, 0.95, 1.07, 0.98, 1],
          rotate: [-3, 3, -3],
          transition: { duration: 1.7, repeat: Infinity, ease: "easeInOut" as const },
        };
      case "coding":
        return {
          y: [0, -6, -2, -7, 0],
          scaleY: [1, 1.015, 0.99, 1.02, 1],
          rotate: [-1.5, 1.5, -1, 1.5, -1.5],
          transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" as const },
        };
      case "think":
        return {
          y: [0, -8, 0],
          rotate: [-1, 5, 5, -1],
          scale: [1, 1.025, 1],
          transition: { duration: 3.4, repeat: Infinity, ease: "easeInOut" as const },
        };
      case "wave":
      default:
        return {
          y: [0, -10, 0],
          scaleY: [1, 1.025, 1],
          scaleX: [1, 0.985, 1],
          rotate: [-2.5, 2.5, -2.5],
          transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const },
        };
    }
  };

  return (
    <motion.div
      ref={mascotBoxRef}
      style={{ x: dragX, y: dragY }}
      drag
      dragConstraints={constraints}
      dragElastic={0}
      dragMomentum={false}
      onDragStart={() => {
        updateBounds();
        wasDraggedRef.current = true;
        userMovedRef.current = true;
        setIsDragging(true);
      }}
      onDragEnd={() => {
        setIsDragging(false);
        const line = DROP_LINES[dropCount % DROP_LINES.length]!;
        setDropCount((d) => d + 1);
        triggerMorph("jumping", line);
        setBubbleOpen(true);
        window.setTimeout(() => {
          wasDraggedRef.current = false;
        }, 120);
      }}
      whileDrag={{ cursor: "grabbing" }}
      className="fixed right-3 bottom-3 z-[100] flex cursor-grab flex-col items-end touch-none sm:right-6 sm:bottom-6"
      aria-live="polite"
    >
        {/* Speech Bubble */}
        <AnimatePresence mode="wait">
          {bubbleOpen ? (
            <motion.div
              key={text}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 8, scale: 0.92 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 6, scale: 0.94 }
              }
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto relative mb-1 max-w-[220px] rounded-2xl rounded-br-sm border border-cyan-300/40 bg-[#070d1f]/92 px-3.5 py-2.5 pr-7 text-xs font-medium leading-snug text-slate-100 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md sm:max-w-[250px] sm:text-[13px]"
            >
              <span>{text}</span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setBubbleOpen(false);
                }}
                aria-label="Hide mascot message"
                className="absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Interactive Full-Body Morph Stage */}
        <button
          type="button"
          onClick={handleClick}
          aria-label={`GDG MANIT mascot (${meta.label} pose) — drag to move or click to morph`}
          className="group relative flex h-24 w-24 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:h-32 sm:w-32 md:h-36 md:w-36"
        >
          {/* Ambient dynamic glow tinted to current mascot pose */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-full blur-2xl transition-colors duration-500"
            style={{
              background: `radial-gradient(circle, ${meta.glow} 0%, transparent 72%)`,
            }}
          />

          {/* Energy Morph Ring + Sparkle Burst triggered on every transformation */}
          {!prefersReducedMotion && morphKey > 0 ? (
            <motion.span
              key={`ring-${morphKey}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full border-2 border-cyan-300/75"
              initial={{ scale: 0.45, opacity: 0.95 }}
              animate={{ scale: 1.35, opacity: 0 }}
              transition={{ duration: 0.62, ease: "easeOut" }}
            />
          ) : null}

          {!prefersReducedMotion && morphKey > 0 ? (
            <motion.span
              key={`burst-${morphKey}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              initial={{ opacity: 1, scale: 0.6, rotate: -18 }}
              animate={{ opacity: 0, scale: 1.3, rotate: 18 }}
              transition={{ duration: 0.68, ease: "easeOut" }}
            >
              <span className="absolute top-3 left-5 h-2.5 w-2.5 rounded-full bg-cyan-300" />
              <span className="absolute top-6 right-3 h-2 w-2 rounded-full bg-yellow-300" />
              <span className="absolute bottom-7 left-3 h-2 w-2 rounded-full bg-rose-400" />
              <span className="absolute right-6 bottom-4 h-2 w-2 rounded-full bg-emerald-400" />
            </motion.span>
          ) : null}

          {/* Continuous gentle pose float/sway wrapper */}
          <motion.div
            animate={getIdleMotion()}
            className="relative z-10 h-full w-full will-change-transform"
          >
            {/* Full-body morph transition between the 4 distinct 3D poses */}
            <AnimatePresence mode="wait">
              <motion.div
                key={form}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.68, rotate: -10, filter: "blur(6px)" }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.18, rotate: 12, filter: "blur(8px)" }
                }
                transition={{
                  duration: 0.34,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative h-full w-full"
              >
                {form === "wave" ? (
                  <>
                    {/* Base body & head (excludes waving hand so it splits seamlessly at the wrist) */}
                    <Image
                      src={meta.src}
                      alt={meta.alt}
                      width={512}
                      height={512}
                      priority
                      unoptimized
                      draggable={false}
                      style={{
                        clipPath:
                          "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 61%, 25% 61%, 30% 55%, 30% 35%, 0% 35%)",
                      }}
                      className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
                    />

                    {/* Articulated REAL 3D waving hand rotating around its wrist joint */}
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { rotate: [-14, 16, -12, 14, -14] }
                      }
                      transition={{
                        duration: 1.9,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      style={{ transformOrigin: "29% 55%" }}
                      className="pointer-events-none absolute inset-0"
                    >
                      <Image
                        src={meta.src}
                        alt=""
                        width={512}
                        height={512}
                        priority
                        unoptimized
                        draggable={false}
                        style={{
                          clipPath:
                            "polygon(0% 34%, 31% 34%, 31% 56%, 25% 62%, 0% 62%)",
                        }}
                        className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.5)]"
                      />
                    </motion.div>

                    {/* Pulsing blue antenna beacon */}
                    {!prefersReducedMotion ? (
                      <motion.span
                        aria-hidden="true"
                        animate={{ scale: [0.8, 1.35, 0.8], opacity: [0.45, 0.95, 0.45] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                        className="pointer-events-none absolute top-[1%] left-[57%] h-5 w-5 rounded-full bg-cyan-300/60 blur-sm sm:h-6 sm:w-6"
                      />
                    ) : null}

                    {/* Aligned blinking shutters on the waving pose */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[31%] left-[44%] h-[9.5%] w-[11%] origin-top rounded-full bg-[#0d1422] transition-transform duration-100 ease-in-out"
                      style={{ transform: blinkLeft ? "scaleY(1)" : "scaleY(0)" }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[31.5%] left-[60%] h-[9.5%] w-[11%] origin-top rounded-full bg-[#0d1422] transition-transform duration-100 ease-in-out"
                      style={{ transform: blinkRight ? "scaleY(1)" : "scaleY(0)" }}
                    />
                  </>
                ) : (
                  <>
                    <Image
                      src={meta.src}
                      alt={meta.alt}
                      width={512}
                      height={512}
                      priority
                      unoptimized
                      draggable={false}
                      className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
                    />

                    {/* Pose-specific living FX */}
                    {!prefersReducedMotion && form === "think" ? (
                      <>
                        {/* Pulsing glowing lightbulb aura */}
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [0.85, 1.4, 0.85], opacity: [0.35, 0.85, 0.35] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute top-[31%] right-[21%] h-10 w-10 rounded-full bg-amber-300/45 blur-md"
                        />
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.4, 0.9, 0.4] }}
                          transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute top-[1%] left-[25%] h-5 w-5 rounded-full bg-cyan-300/60 blur-sm"
                        />
                      </>
                    ) : null}

                    {!prefersReducedMotion && form === "coding" ? (
                      <>
                        {/* Flickering cyan laptop screen glow cast upward */}
                        <motion.span
                          aria-hidden="true"
                          animate={{ opacity: [0.25, 0.65, 0.35, 0.72, 0.3] }}
                          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute top-[43%] left-[24%] h-10 w-14 rounded-full bg-cyan-400/45 blur-lg"
                        />
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [0.85, 1.3, 0.85], opacity: [0.45, 0.95, 0.45] }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute top-[1%] left-[52%] h-5 w-5 rounded-full bg-cyan-300/60 blur-sm"
                        />
                      </>
                    ) : null}

                    {!prefersReducedMotion && form === "jumping" ? (
                      <>
                        {/* Rising celebration sparkles */}
                        <motion.span
                          aria-hidden="true"
                          animate={{ y: [6, -16], opacity: [0, 1, 0], scale: [0.7, 1.2, 0.6] }}
                          transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                          className="pointer-events-none absolute top-[14%] left-[14%] h-2.5 w-2.5 rounded-full bg-cyan-300"
                        />
                        <motion.span
                          aria-hidden="true"
                          animate={{ y: [8, -14], opacity: [0, 1, 0], scale: [0.7, 1.2, 0.6] }}
                          transition={{ duration: 1.4, delay: 0.4, repeat: Infinity, ease: "easeOut" }}
                          className="pointer-events-none absolute top-[12%] right-[14%] h-2.5 w-2.5 rounded-full bg-yellow-300"
                        />
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [0.85, 1.35, 0.85], opacity: [0.5, 0.95, 0.5] }}
                          transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute top-[1%] left-[47%] h-5 w-5 rounded-full bg-cyan-300/65 blur-sm"
                        />
                      </>
                    ) : null}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Subtle morph form dots revealed on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 flex gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            {FORM_ORDER.map((key) => (
              <span
                key={key}
                className={`h-1.5 rounded-full transition-all ${
                  key === form ? "w-4 bg-cyan-300" : "w-1.5 bg-slate-500/70"
                }`}
              />
            ))}
          </span>
        </button>
      </motion.div>
  );
}
