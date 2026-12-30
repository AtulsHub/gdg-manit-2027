"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { EventConfig, NavigationItem } from "@/config/schema";
import { GoogleDots } from "@/components/ui/BrandIcons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import { getDerivedRegistration } from "@/lib/registration";

interface NavbarProps {
  event: EventConfig;
  items: NavigationItem[];
}

/**
 * Razor-sharp Swiss exhibition navbar.
 * Warm paper surface with bold ink rules and active indicator.
 */
export function Navbar({ event, items }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const reg = getDerivedRegistration(event);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.href.replace("#", "")))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35] },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-[90] border-b border-[#111210]/15 transition-colors duration-200",
        scrolled ? "bg-[#F6F3EC]/96 backdrop-blur-md" : "bg-[#F6F3EC]",
      )}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10"
      >
        {/* Minimal Brand Mark */}
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-3 text-[#111210]"
          aria-label={`${event.communityName} — return to top`}
        >
          <GoogleDots />
          <span className="font-display text-sm font-bold tracking-tight">
            GENX<span className="text-[#1A4BFF]">27</span>
          </span>
          <span className="hidden h-4 w-px bg-[#111210]/20 sm:block" aria-hidden="true" />
          <span className="hidden font-mono text-xs font-medium uppercase tracking-[0.1em] text-[#262924] sm:inline">
            {event.communityName}
          </span>
        </a>

        {/* Clean borderless editorial links */}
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
                  "relative inline-flex min-h-11 items-center font-mono text-xs font-bold uppercase tracking-[0.14em] transition-colors",
                  isActive
                    ? "text-[#1A4BFF]"
                    : "text-[#262924] hover:text-[#111210]",
                )}
              >
                {item.label}
                {isActive ? (
                  <motion.span
                    layoutId="nav-bar-active"
                    className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1A4BFF]"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                ) : null}
              </a>
            );
          })}
        </div>

        {/* Right controls: theme toggle + optional register CTA + mobile menu */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {reg.canRegister && reg.href ? (
            <a
              href={reg.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-10 items-center bg-[#111210] px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FFD000] transition hover:bg-[#1A4BFF] hover:text-white lg:inline-flex"
            >
              Register Now ↗
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center text-[#111210] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#111210]/15 bg-[#F6F3EC] lg:hidden"
          >
            <div className="flex flex-col px-5 py-4">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    const target = document.getElementById(item.href.replace("#", ""));
                    window.requestAnimationFrame(() => {
                      if (target) {
                        target.scrollIntoView({ behavior: "smooth", block: "start" });
                        window.history.replaceState(null, "", item.href);
                      } else {
                        window.location.hash = item.href;
                      }
                    });
                  }}
                  className="inline-flex min-h-12 cursor-pointer items-center border-b border-[#111210]/12 font-display text-xl font-semibold text-[#111210]"
                >
                  {item.label}
                </a>
              ))}
              {reg.canRegister && reg.href ? (
                <a
                  href={reg.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="mt-5 inline-flex min-h-12 items-center justify-center bg-[#111210] font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FFD000]"
                >
                  Register Now ↗
                </a>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
