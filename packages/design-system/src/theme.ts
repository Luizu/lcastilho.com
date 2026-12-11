export type Theme = "light" | "dark";

export const DEFAULT_THEME: Theme = "light";
export const THEME_STORAGE_KEY = "lc_theme";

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

export function getThemeInitScript(): string {
  return `(function(){try{var t=window.localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"){document.documentElement.setAttribute("data-theme","dark");}else{document.documentElement.removeAttribute("data-theme");}}catch(_e){}})();`;
}
