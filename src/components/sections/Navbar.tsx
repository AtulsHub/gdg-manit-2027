"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { EventConfig, NavigationItem } from "@/config/schema";
import { GoogleDots } from "@/components/ui/BrandIcons";
import { RegisterButton } from "@/components/ui/RegisterButton";
import { cn } from "@/lib/cn";

interface NavbarProps {
  event: EventConfig;
  items: NavigationItem[];
}

/**
 * Slim, editorial conference navbar.
 * Transparent at top, subtle scrim + backdrop blur on scroll. No pill containers.
 */
export function Navbar({ event, items }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = items.map((item) => item.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top?.target?.id) setActiveId(top.target.id);
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 transition-colors duration-300",
        scrolled
          ? "border-b border-white/[0.08] bg-[#02040a]/78 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-10"
      >
        {/* Minimal GDG / Community wordmark */}
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-3 text-slate-100 transition hover:opacity-85"
          aria-label={`${event.communityName} — return to top`}
        >
          <GoogleDots />
          <span className="font-display text-sm font-semibold tracking-tight">
            {event.communityName}
          </span>
        </a>

        {/* Clean borderless text links */}
        <div className="hidden items-center gap-7 lg:flex">
          {items.map((item) => {
            const targetId = item.href.replace("#", "");
            const isActive = activeId === targetId;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center text-[13px] font-medium tracking-wide transition-colors",
                  isActive
                    ? "text-white"
                    : "text-[var(--color-text-muted)] hover:text-white",
                )}
              >
                {item.label}
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute right-0 bottom-2 left-0 h-px bg-cyan-300"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                ) : null}
              </a>
            );
          })}
        </div>

        {/* Single distinctive CTA */}
        <div className="hidden lg:flex">
          <RegisterButton event={event} size="sm" />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center text-slate-100 transition hover:text-cyan-300 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-white/10 bg-[#02040a]/96 px-5 pt-2 pb-7 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col">
              {items.map((item) => {
                const targetId = item.href.replace("#", "");
                const isActive = activeId === targetId;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "inline-flex min-h-12 items-center border-b border-white/[0.06] text-lg font-medium transition",
                      isActive ? "text-cyan-300" : "text-slate-200 hover:text-white",
                    )}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="pt-6">
                <RegisterButton event={event} size="md" className="w-full" />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
