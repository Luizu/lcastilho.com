"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { DEFAULT_THEME, resolveNextTheme, THEME_STORAGE_KEY, type Theme } from "../theme";

export interface ThemeToggleProps {
  readonly darkLabel: string;
  readonly lightLabel: string;
}

function readCurrentTheme(): Theme {
  if (typeof document === "undefined") {
    return DEFAULT_THEME;
  }
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function applyTheme(next: Theme): void {
  switch (next) {
    case "light":
      document.documentElement.setAttribute("data-theme", "light");
      break;
    case "dark":
      document.documentElement.removeAttribute("data-theme");
      break;
    default: {
      const exhaustive: never = next;
      throw new Error(`Unhandled Theme: ${String(exhaustive)}`);
    }
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage failures in restricted browsing contexts
  }
}

export function ThemeToggle({ darkLabel, lightLabel }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => {
    setTheme(readCurrentTheme());
  }, []);

  const handleToggle = () => {
    const next = resolveNextTheme(theme);
    applyTheme(next);
    setTheme(next);
  };

  const label = theme === "dark" ? lightLabel : darkLabel;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-line-subtle bg-surface text-ink-secondary transition-colors duration-[var(--duration-base)] motion-reduce:transition-none hover:border-line-strong hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
