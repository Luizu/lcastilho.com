import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_THEME,
  getThemeInitScript,
  isTheme,
  resolveNextTheme,
  THEME_STORAGE_KEY,
} from "./theme";

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("theme utilities", () => {
  it("defaults to light mineral paper editorial theme", () => {
    expect(DEFAULT_THEME).toBe("light");
  });

  it("validates dark and light themes strictly", () => {
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("light")).toBe(true);
    expect(isTheme("system")).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });

  it("toggles between light and dark deterministically", () => {
    expect(resolveNextTheme("light")).toBe("dark");
    expect(resolveNextTheme("dark")).toBe("light");
  });

  it("generates inline pre-hydration script referencing canonical storage key", () => {
    const script = getThemeInitScript();
    expect(script).toContain(THEME_STORAGE_KEY);
    expect(script).toContain("data-theme");
    expect(script).toContain('"dark"');
  });

  it("executes pre-hydration script to mutate data-theme from localStorage", () => {
    const runInit = new Function(getThemeInitScript()) as () => void;

    runInit();
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();

    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    runInit();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    runInit();
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
  });
});
