"use client";

import { Moon, Sun } from "lucide-react";
import { type MouseEvent, useEffect, useState } from "react";
import {
  applyTheme,
  DEFAULT_THEME,
  readCurrentTheme,
  resolveNextTheme,
  THEME_CHANGE_EVENT,
  type Theme,
} from "../theme";

export type ThemeToggleTone = "default" | "dark-bar";

export interface ThemeToggleProps {
  readonly darkLabel: string;
  readonly lightLabel: string;
  readonly tone?: ThemeToggleTone;
  readonly className?: string;
}

function resolveToneClasses(tone: ThemeToggleTone): string {
  switch (tone) {
    case "default":
      return "text-ink-secondary hover:bg-elevated hover:text-ink-primary focus-visible:outline-accent";
    case "dark-bar":
      return "text-[#A6ACB8] hover:bg-[#1C2027] hover:text-[#F4F3EF] focus-visible:outline-[#DF9142]";
    default: {
      const exhaustive: never = tone;
      throw new Error(`Unhandled ThemeToggleTone: ${String(exhaustive)}`);
    }
  }
}

export function ThemeToggle({
  darkLabel,
  lightLabel,
  tone = "default",
  className,
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => {
    setTheme(readCurrentTheme());
    const handleThemeChange = () => {
      setTheme(readCurrentTheme());
    };
    window.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
  }, []);

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    // Repeated clicks during the reveal must not initiate competing snapshots.
    if (root.dataset.themeMotion === "iris") return;
    const next = resolveNextTheme(readCurrentTheme());
    const commit = () => {
      applyTheme(next);
      setTheme(next);
    };
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector(".route-curtain[data-phase]")
    ) {
      commit();
      return;
    }
    if (typeof document.startViewTransition !== "function") {
      root.dataset.themeMotion = "fade";
      commit();
      window.setTimeout(() => {
        if (root.dataset.themeMotion === "fade") delete root.dataset.themeMotion;
      }, 180);
      return;
    }
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    root.style.setProperty("--theme-origin", `${x}px ${y}px`);
    root.style.setProperty("--theme-radius", `${radius}px`);
    root.dataset.themeMotion = "iris";
    const clear = () => {
      delete root.dataset.themeMotion;
      root.style.removeProperty("--theme-origin");
      root.style.removeProperty("--theme-radius");
    };
    try {
      const transition = document.startViewTransition(commit);
      // The update callback still runs when the browser skips a snapshot.
      void transition.ready.catch(() => {});
      void transition.finished.then(clear, clear);
    } catch {
      clear();
      commit();
    }
  };

  const label = theme === "dark" ? lightLabel : darkLabel;
  const resolvedClassName =
    className ??
    `inline-flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors duration-[var(--duration-base)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 ${resolveToneClasses(tone)}`;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
      className={resolvedClassName}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
