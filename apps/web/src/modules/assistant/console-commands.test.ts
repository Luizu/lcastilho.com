import { describe, expect, it } from "vitest";
import { executeConsoleCommand } from "./console-commands";

const SAMPLE_CASES = [
  { index: "01", title: "Omnichannel Logistics", slug: "omnichannel-logistics-unified-commerce" },
  { index: "02", title: "Checkout & POS Latency", slug: "checkout-payments-pos-concurrency" },
] as const;

describe("executeConsoleCommand", () => {
  it("handles deterministic local commands in EN and PT-BR with zero LLM calls", () => {
    const whoami = executeConsoleCommand("whoami", "en", SAMPLE_CASES);
    expect(whoami?.kind).toBe("reply");
    if (whoami?.kind === "reply") {
      expect(whoami.content).toContain("Luiz Castilho");
      expect(whoami.content).toContain("Stefanini LATAM");
    }

    const metricsPt = executeConsoleCommand("$ metrics", "pt-br", SAMPLE_CASES);
    expect(metricsPt?.kind).toBe("reply");
    if (metricsPt?.kind === "reply") {
      expect(metricsPt.content).toContain("349");
      expect(metricsPt.content).toContain("39ms");
      expect(metricsPt.citations.length).toBeGreaterThan(0);
    }
  });

  it("renders dynamic clickable citations for the cases command", () => {
    const result = executeConsoleCommand("/cases", "en", SAMPLE_CASES);
    expect(result?.kind).toBe("reply");
    if (result?.kind === "reply") {
      expect(result.citations.map((c) => c.url)).toEqual([
        "/en/cases/omnichannel-logistics-unified-commerce",
        "/en/cases/checkout-payments-pos-concurrency",
      ]);
    }
  });

  it("returns clear action for clear command", () => {
    expect(executeConsoleCommand("clear", "en", SAMPLE_CASES)).toEqual({ kind: "clear" });
  });

  it("returns null for free-form questions so they stream via /api/assistant", () => {
    expect(
      executeConsoleCommand("How did Luiz cut CI time by 66%?", "en", SAMPLE_CASES),
    ).toBeNull();
  });
});
