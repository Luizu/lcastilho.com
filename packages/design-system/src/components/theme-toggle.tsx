"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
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

  const handleToggle = () => {
    const next = resolveNextTheme(theme);
    applyTheme(next);
    setTheme(next);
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
