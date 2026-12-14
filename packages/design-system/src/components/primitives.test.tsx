import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyTheme, THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from "../theme";
import { Badge } from "./badge";
import { BrandLogo } from "./brand-logo";
import { Button } from "./button";
import { Card } from "./card";
import { Container } from "./container";
import { Hairline } from "./hairline";
import { MetricStat } from "./metric-stat";
import { ThemeToggle } from "./theme-toggle";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("design-system primitives", () => {
  it("renders BrandLogo in auto, dark, and light tones using tight-cropped PNGs with zero SVGs", () => {
    const { container: autoContainer } = render(<BrandLogo />);
    const autoImages = autoContainer.querySelectorAll("img");
    expect(autoImages).toHaveLength(2);
    expect(autoImages[0]?.getAttribute("src")).toBe("/brand/logo-white-tight.png");
    expect(autoImages[1]?.getAttribute("src")).toBe("/brand/logo-black-tight.png");
    expect(autoContainer.querySelector("svg")).toBeNull();

    const { container: darkContainer } = render(<BrandLogo tone="dark" />);
    const darkImages = darkContainer.querySelectorAll("img");
    expect(darkImages).toHaveLength(1);
    expect(darkImages[0]?.getAttribute("src")).toBe("/brand/logo-white-tight.png");
    expect(darkContainer.querySelector("svg")).toBeNull();

    const { container: lightContainer } = render(<BrandLogo tone="light" size="compact" />);
    const lightImg = lightContainer.querySelector("img");
    expect(lightImg?.getAttribute("src")).toBe("/brand/logo-black-tight.png");
    expect(lightContainer.querySelector("svg")).toBeNull();
  });

  it("renders MetricStat with tabular numeric styling and optional detail", () => {
    render(<MetricStat value="349k+" label="Orders Unified" detail="3 distributed services" />);
    expect(screen.getByText("349k+")).toHaveClass("tabular-nums");
    expect(screen.getByText("Orders Unified")).toBeInTheDocument();
    expect(screen.getByText("3 distributed services")).toBeInTheDocument();
  });

  it("toggles document data-theme between dark default and mineral paper light and persists in localStorage", () => {
    render(<ThemeToggle darkLabel="Switch to dark" lightLabel="Switch to light" />);
    const button = screen.getByRole("button", { name: "Switch to light" });
    fireEvent.click(button);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(button).toHaveAccessibleName("Switch to dark");

    fireEvent.click(button);
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(button).toHaveAccessibleName("Switch to light");
  });

  it("initializes ThemeToggle in light state when data-theme=light is already on html", () => {
    document.documentElement.setAttribute("data-theme", "light");
    render(<ThemeToggle darkLabel="Switch to dark" lightLabel="Switch to light" />);

    const button = screen.getByRole("button", { name: "Switch to dark" });
    expect(button).toHaveAccessibleName("Switch to dark");

    fireEvent.click(button);
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(button).toHaveAccessibleName("Switch to light");
  });

  it("supports default semantic tone and dark-bar tone on ThemeToggle", () => {
    const { rerender } = render(
      <ThemeToggle darkLabel="Switch to dark" lightLabel="Switch to light" />,
    );
    expect(screen.getByTestId("theme-toggle")).toHaveClass("text-ink-secondary");

    rerender(
      <ThemeToggle tone="dark-bar" darkLabel="Switch to dark" lightLabel="Switch to light" />,
    );
    expect(screen.getByTestId("theme-toggle")).toHaveClass("text-[#A6ACB8]");
  });

  it("reacts to THEME_CHANGE_EVENT dispatched externally", () => {
    render(<ThemeToggle darkLabel="Switch to dark" lightLabel="Switch to light" />);
    const button = screen.getByRole("button", { name: "Switch to light" });

    act(() => {
      document.documentElement.setAttribute("data-theme", "light");
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: "light" }));
    });
    expect(button).toHaveAccessibleName("Switch to dark");

    act(() => {
      applyTheme("dark");
    });
    expect(button).toHaveAccessibleName("Switch to light");
  });

  it("renders Button variants and forwards click handlers", () => {
    const onClick = vi.fn();
    render(
      <div>
        <Button variant="primary" onClick={onClick}>
          Primary
        </Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
      </div>,
    );
    const primary = screen.getByRole("button", { name: "Primary" });
    expect(primary).toHaveAttribute("type", "button");
    fireEvent.click(primary);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Secondary" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ghost" })).toBeInTheDocument();
  });

  it("renders Badge tones and structural primitives (Card, Container, Hairline)", () => {
    const { container } = render(
      <Container>
        <Card>
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="error">Error</Badge>
          <Hairline />
        </Card>
      </Container>,
    );
    expect(screen.getByText("Neutral")).toBeInTheDocument();
    expect(screen.getByText("Accent")).toBeInTheDocument();
    expect(screen.getByText("Success")).toBeInTheDocument();
    expect(screen.getByText("Warning")).toBeInTheDocument();
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(container.querySelector("hr")).not.toBeNull();
  });
});
