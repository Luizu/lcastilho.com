import { describe, expect, it } from "vitest";
import {
  buildGroundedSystemPrompt,
  DeterministicMockAssistantEngine,
  extractCitations,
} from "./adapters/assistant";
import { createPlatformServices } from "./factory";
import type { AssistantKnowledgeChunk } from "./types";

const CHUNKS: readonly AssistantKnowledgeChunk[] = [
  {
    id: "case:en:pos:0",
    kind: "case",
    locale: "en",
    slug: "payments-marketplace-pos-concurrency",
    title: "Multi-Provider Payments & POS Concurrency",
    section: "Redis Cache",
    url: "/en/cases/payments-marketplace-pos-concurrency#redis-cache",
    text: "Cut PRINT phase latency 75% from 155ms to 39ms using event-invalidated Redis cache.",
    tags: ["PostgreSQL", "Redis"],
  },
  {
    id: "case:en:ci:0",
    kind: "case",
    locale: "en",
    slug: "backend-modernization-ci-66",
    title: "Backend Modernization & 66% Faster CI",
    section: "SWC & Parallel Suites",
    url: "/en/cases/backend-modernization-ci-66#swc-parallel-suites",
    text: "Migrated Jest to SWC and isolated integration suites, cutting CI wall-clock time by 66%.",
    tags: ["TypeScript", "SWC", "CI"],
  },
];

describe("AssistantEngine adapters", () => {
  it("deduplicates citations by URL while preserving order", () => {
    const first = CHUNKS[0];
    const second = CHUNKS[1];
    if (!first || !second) {
      throw new Error("Expected test chunks");
    }
    const citations = extractCitations([first, first, second, first]);
    expect(citations).toHaveLength(2);
    expect(citations[0]).toEqual({
      title: first.title,
      section: first.section,
      url: first.url,
      kind: "case",
    });
    expect(citations[1]?.url).toBe(second.url);
  });

  it("builds strict grounded system prompts in EN and PT-BR forbidding fabrication", () => {
    const enPrompt = buildGroundedSystemPrompt("en", CHUNKS);
    expect(enPrompt).toContain("Respond concisely in English.");
    expect(enPrompt).toContain("never invent");
    expect(enPrompt).toContain("39ms");
    expect(enPrompt).toContain("/en/cases/payments-marketplace-pos-concurrency#redis-cache");
    expect(enPrompt).toContain("without raw markdown links");

    const ptPrompt = buildGroundedSystemPrompt("pt-br", []);
    expect(ptPrompt).toContain("Portuguese (PT-BR)");
    expect(ptPrompt).toContain("never invent");
  });

  it("streams deterministic grounded response with citations in EN and PT-BR mock mode", async () => {
    const engine = new DeterministicMockAssistantEngine();
    const enResult = await engine.stream({
      locale: "en",
      messages: [{ role: "user", content: "How did Luiz reduce POS latency?" }],
      chunks: CHUNKS,
    });

    let enCollected = "";
    for await (const delta of enResult.textStream) {
      enCollected += delta;
    }
    expect(enCollected).toContain("Multi-Provider Payments & POS Concurrency");
    expect(enCollected).toContain("39ms");
    expect(enResult.citations).toHaveLength(2);
    expect(await enResult.getEstimatedTokens()).toBeGreaterThan(0);

    const ptResult = await engine.stream({
      locale: "pt-br",
      messages: [{ role: "user", content: "Me fale sobre a experiência do Luiz" }],
      chunks: [],
    });

    let ptCollected = "";
    for await (const delta of ptResult.textStream) {
      ptCollected += delta;
    }
    expect(ptCollected).toContain("Luiz Castilho");
    expect(ptCollected).toContain("/pt-br/cases");
    expect(ptResult.citations).toHaveLength(0);
  });

  it("selects mock AI mode by default and live AI mode when OPENAI_API_KEY is configured", () => {
    const devServices = createPlatformServices({});
    expect(devServices.mode.ai).toBe("mock");

    const liveServices = createPlatformServices({
      OPENAI_API_KEY: "sk-test-123",
      AI_MODEL_ID: "gpt-4o-mini",
    });
    expect(liveServices.mode.ai).toBe("live");
  });
});
