"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[70] h-[4px] origin-left bg-[linear-gradient(90deg,#1A4BFF_0%,#E6392E_34%,#FFD000_67%,#00A859_100%)]"
      style={{ scaleX }}
    />
  );
}
