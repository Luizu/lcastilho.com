export type Theme = "light" | "dark";

export const DEFAULT_THEME: Theme = "light";
export const THEME_STORAGE_KEY = "lc_theme";
export const THEME_CHANGE_EVENT = "lc-theme-change";

export function isTheme(value: unknown): value is Theme {
  return value === "dark" || value === "light";
}

export function resolveNextTheme(current: Theme): Theme {
  switch (current) {
    case "light":
      return "dark";
    case "dark":
      return "light";
    default: {
      const exhaustive: never = current;
      throw new Error(`Unhandled theme variant: ${String(exhaustive)}`);
    }
  }
}

export function readCurrentTheme(): Theme {
  if (typeof document === "undefined") {
    return DEFAULT_THEME;
  }
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function applyTheme(next: Theme): void {
  if (typeof document === "undefined") {
    return;
  }
  switch (next) {
    case "dark":
      document.documentElement.setAttribute("data-theme", "dark");
      break;
    case "light":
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
  window.dispatchEvent(new CustomEvent<Theme>(THEME_CHANGE_EVENT, { detail: next }));
}

export function getThemeInitScript(): string {
  return `(function(){try{var t=window.localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"){document.documentElement.setAttribute("data-theme","dark");}else{document.documentElement.removeAttribute("data-theme");}}catch(_e){}})();`;
}
