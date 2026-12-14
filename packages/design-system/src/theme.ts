export type Theme = "dark" | "light";

export const DEFAULT_THEME: Theme = "dark";
export const THEME_STORAGE_KEY = "lc_theme";
export const THEME_CHANGE_EVENT = "lc-theme-change";

export function isTheme(value: unknown): value is Theme {
  return value === "dark" || value === "light";
}

export function resolveNextTheme(current: Theme): Theme {
  switch (current) {
    case "dark":
      return "light";
    case "light":
      return "dark";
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
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

export function applyTheme(next: Theme): void {
  if (typeof document === "undefined") {
    return;
  }
  switch (next) {
    case "dark":
      document.documentElement.removeAttribute("data-theme");
      break;
    case "light":
      document.documentElement.setAttribute("data-theme", "light");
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
  return `(function(){try{var t=window.localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"){document.documentElement.setAttribute("data-theme","light");}else{document.documentElement.removeAttribute("data-theme");}}catch(_e){}})();`;
}
