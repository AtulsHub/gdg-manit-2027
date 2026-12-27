"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[3px] origin-left bg-[linear-gradient(90deg,#4285F4_0%,#EA4335_34%,#FBBC05_66%,#34A853_100%)]"
      style={{ scaleX }}
    />
  );
}
