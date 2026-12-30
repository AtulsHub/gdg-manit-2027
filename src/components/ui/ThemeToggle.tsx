"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "genx-theme";

function applyTheme(next: "light" | "dark") {
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  window.dispatchEvent(new CustomEvent("genx-theme-change", { detail: next }));
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const initial =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(initial);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        // Ignore storage restrictions.
      }
      const next = event.matches ? "dark" : "light";
      setTheme(next);
      applyTheme(next);
    };

    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures.
    }
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="theme-toggle-pill group relative inline-flex h-10 w-[72px] shrink-0 cursor-pointer items-center rounded-full border-2 border-[#111210] p-1 transition-colors duration-300"
      style={{
        backgroundColor: isDark ? "#201E19" : "#FFD000",
        borderColor: isDark ? "#4A463C" : "#111210",
      }}
    >
      {/* Sky details: subtle twinkling stars in dark mode */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-2.5 top-2 h-1 w-1 rounded-full bg-[#F2EEE3] transition-all duration-300 ${
          isDark ? "scale-100 opacity-90" : "scale-0 opacity-0"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-4.5 bottom-2 h-1.5 w-1.5 rounded-full bg-[#7A97FF] transition-all delay-75 duration-300 ${
          isDark ? "scale-100 opacity-85" : "scale-0 opacity-0"
        }`}
      />
      {/* Warm mini cloud/dot in light mode */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#111210]/25 transition-all duration-300 ${
          isDark ? "scale-0 opacity-0" : "scale-100 opacity-100"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-4 bottom-2 h-1 w-1 rounded-full bg-[#E6392E]/70 transition-all duration-300 ${
          isDark ? "scale-0 opacity-0" : "scale-100 opacity-100"
        }`}
      />

      {/* Sliding Sun / Moon Orb */}
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark
            ? "translate-x-[32px] rotate-[360deg] border-[#4A463C] bg-[#141310] text-[#FFD000]"
            : "translate-x-0 rotate-0 border-[#111210] bg-[#F6F3EC] text-[#111210]"
        }`}
      >
        {isDark ? (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-3.5 w-3.5"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="h-4 w-4"
          >
            <circle cx="12" cy="12" r="4" fill="#FFD000" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        )}
      </span>
    </button>
  );
}
