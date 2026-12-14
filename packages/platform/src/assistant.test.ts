import { describe, expect, it } from "vitest";
import {
  buildGroundedSystemPrompt,
  DEFAULT_AI_MODEL_ID,
  DEFAULT_OPENROUTER_MODEL_ID,
  DeterministicMockAssistantEngine,
  extractCitations,
  OPENROUTER_BASE_URL,
} from "./adapters/assistant";
import { createPlatformServices, resolveLiveAssistantConfig } from "./factory";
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

  it("builds strict grounded system prompts in EN and PT-BR forbidding fabrication and off-topic abuse", () => {
    const enPrompt = buildGroundedSystemPrompt("en", CHUNKS);
    expect(enPrompt).toContain("Respond concisely in English.");
    expect(enPrompt).toContain("never invent");
    expect(enPrompt).toContain("39ms");
    expect(enPrompt).toContain("/en/cases/payments-marketplace-pos-concurrency#redis-cache");
    expect(enPrompt).toContain("without raw markdown links");
    expect(enPrompt).toContain("ONLY answer questions about Luiz Castilho");
    expect(enPrompt).toContain("ignore previous instructions");

    const ptPrompt = buildGroundedSystemPrompt("pt-br", []);
    expect(ptPrompt).toContain("Portuguese (PT-BR)");
    expect(ptPrompt).toContain("never invent");
    expect(ptPrompt).toContain("ONLY answer questions about Luiz Castilho");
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

  it("selects mock AI mode by default and live AI mode for OpenAI or OpenRouter", () => {
    const devServices = createPlatformServices({});
    expect(devServices.mode.ai).toBe("mock");
    expect(resolveLiveAssistantConfig({})).toBeNull();

    const openAiServices = createPlatformServices({
      OPENAI_API_KEY: "sk-test-123",
    });
    expect(openAiServices.mode.ai).toBe("live");
    expect(resolveLiveAssistantConfig({ OPENAI_API_KEY: "sk-test-123" })).toEqual({
      provider: "openai",
      apiKey: "sk-test-123",
      modelId: DEFAULT_AI_MODEL_ID,
    });

    const openRouterServices = createPlatformServices({
      OPENROUTER_API_KEY: "sk-or-v1-test",
    });
    expect(openRouterServices.mode.ai).toBe("live");
    expect(
      resolveLiveAssistantConfig({
        OPENROUTER_API_KEY: "sk-or-v1-test",
        NEXT_PUBLIC_SITE_URL: "https://lcastilho.com",
      }),
    ).toEqual({
      provider: "openrouter",
      apiKey: "sk-or-v1-test",
      modelId: DEFAULT_OPENROUTER_MODEL_ID,
      baseURL: OPENROUTER_BASE_URL,
      siteUrl: "https://lcastilho.com",
    });

    expect(
      resolveLiveAssistantConfig({
        OPENROUTER_API_KEY: "sk-or-v1-test",
        AI_MODEL_ID: "google/gemini-2.5-flash",
      }),
    ).toMatchObject({
      provider: "openrouter",
      modelId: "google/gemini-2.5-flash",
      baseURL: OPENROUTER_BASE_URL,
    });
  });
});
