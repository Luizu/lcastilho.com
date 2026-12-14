import { createPlatformServices } from "@portfolio/platform";
import type { AssistantCitation } from "@portfolio/platform/types";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import {
  resetPlatformServicesForTest,
  setPlatformServicesForTest,
} from "@/modules/platform/runtime";
import { POST } from "./route";

describe("POST /api/assistant", () => {
  beforeEach(() => {
    resetPlatformServicesForTest();
  });

  it("validates payload and returns 400 on empty messages, invalid locale, or missing user message", async () => {
    const emptyReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      body: JSON.stringify({ messages: [], locale: "en" }),
    });
    const emptyRes = await POST(emptyReq);
    expect(emptyRes.status).toBe(400);
    expect(((await emptyRes.json()) as { code: string }).code).toBe("INVALID_PAYLOAD");

    const assistantOnlyReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "assistant", content: "Hello" }],
      }),
    });
    const assistantOnlyRes = await POST(assistantOnlyReq);
    expect(assistantOnlyRes.status).toBe(400);
    expect(((await assistantOnlyRes.json()) as { code: string }).code).toBe("MISSING_USER_MESSAGE");

    const tooLongReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "x".repeat(601) }],
      }),
    });
    expect((await POST(tooLongReq)).status).toBe(400);
  });

  it("streams NDJSON citations, deltas, and done event via mock engine and consumes budget", async () => {
    const services = createPlatformServices({});
    setPlatformServicesForTest(services);

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.10" },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "How did Luiz cut CI time by 66%?" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/x-ndjson");

    const raw = await res.text();
    const lines = raw
      .trim()
      .split("\n")
      .map(
        (line) =>
          JSON.parse(line) as {
            type: string;
            citations?: AssistantCitation[];
            text?: string;
            tokens?: number;
            latencyMs?: number;
          },
      );

    const citationsEvent = lines.find((line) => line.type === "citations");
    const deltaEvents = lines.filter((line) => line.type === "delta");
    const doneEvent = lines.find((line) => line.type === "done");

    expect(citationsEvent?.citations?.length).toBeGreaterThan(0);
    expect(deltaEvents.length).toBeGreaterThan(0);
    expect(doneEvent?.tokens).toBeGreaterThan(0);
    expect(typeof doneEvent?.latencyMs).toBe("number");

    const dayKey = new Date().toISOString().slice(0, 10);
    const budgetAfter = await services.budgetGuard.check(dayKey);
    expect(budgetAfter.usedTokens).toBeGreaterThan(0);
  });

  it("returns 429 RATE_LIMITED with retryAfterSec and fallback citations when rate limit is exceeded", async () => {
    const base = createPlatformServices({});
    setPlatformServicesForTest({
      ...base,
      rateLimiter: {
        check: async () => ({
          allowed: false,
          remaining: 0,
          retryAfterSec: 120,
        }),
      },
    });

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.42" },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "Tell me about OpenSearch AI discovery" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("120");
    const body = (await res.json()) as {
      code: string;
      retryAfterSec: number;
      citations: AssistantCitation[];
    };
    expect(body.code).toBe("RATE_LIMITED");
    expect(body.retryAfterSec).toBe(120);
    expect(body.citations.length).toBeGreaterThan(0);
  });

  it("returns 503 BUDGET_EXCEEDED with fallback citations when daily token budget is exhausted", async () => {
    const base = createPlatformServices({ AI_DAILY_TOKEN_CAP: "100" });
    const dayKey = new Date().toISOString().slice(0, 10);
    await base.budgetGuard.consume(dayKey, 100);
    setPlatformServicesForTest(base);

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.99" },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "Explain the 155ms to 39ms POS optimization" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(503);
    const body = (await res.json()) as {
      code: string;
      citations: AssistantCitation[];
    };
    expect(body.code).toBe("BUDGET_EXCEEDED");
    expect(body.citations.length).toBeGreaterThan(0);
  });

  it("allows multi-turn payloads with assistant turns > 600 chars while rejecting user turns > 600 chars", async () => {
    const services = createPlatformServices({});
    setPlatformServicesForTest(services);

    const longAssistantReply = "a".repeat(1200);
    const okReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.55" },
      body: JSON.stringify({
        locale: "en",
        messages: [
          { role: "user", content: "How did Luiz cut CI time by 66%?" },
          { role: "assistant", content: longAssistantReply },
          { role: "user", content: "What about the Redis cache?" },
        ],
      }),
    });
    const okRes = await POST(okReq);
    expect(okRes.status).toBe(200);
    await okRes.text();

    const longUserReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.56" },
      body: JSON.stringify({
        locale: "en",
        messages: [
          { role: "user", content: "u".repeat(601) },
          { role: "assistant", content: "ok" },
          { role: "user", content: "Follow up" },
        ],
      }),
    });
    const longUserRes = await POST(longUserReq);
    expect(longUserRes.status).toBe(400);

    const oversizedAssistantReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.57" },
      body: JSON.stringify({
        locale: "en",
        messages: [
          { role: "assistant", content: "a".repeat(3001) },
          { role: "user", content: "Follow up" },
        ],
      }),
    });
    expect((await POST(oversizedAssistantReq)).status).toBe(400);
  });

  it("returns 503 PROVIDER_UNAVAILABLE with fallbackCitations when assistant streaming fails before headers", async () => {
    const base = createPlatformServices({});
    setPlatformServicesForTest({
      ...base,
      assistant: {
        stream: async () => {
          throw new Error("Upstream OpenAI unreachable");
        },
      },
    });

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.71" },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "How did Luiz cut CI time by 66%?" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(503);
    const body = (await res.json()) as {
      code: string;
      citations: AssistantCitation[];
    };
    expect(body.code).toBe("PROVIDER_UNAVAILABLE");
    expect(body.citations.length).toBeGreaterThan(0);
  });

  it("emits NDJSON PROVIDER_UNAVAILABLE error event with fallbackCitations on mid-stream failure", async () => {
    const base = createPlatformServices({});
    setPlatformServicesForTest({
      ...base,
      assistant: {
        stream: async ({ chunks }) => ({
          citations: chunks.slice(0, 1).map((c) => ({
            title: c.title,
            section: c.section,
            url: c.url,
            kind: c.kind,
          })),
          textStream: (async function* () {
            yield "Partial answer ";
            throw new Error("Mid-stream socket drop");
          })(),
          getEstimatedTokens: async () => 50,
        }),
      },
    });

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.72" },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "Explain the 155ms to 39ms POS optimization" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const raw = await res.text();
    const events = raw
      .trim()
      .split("\n")
      .map(
        (line) =>
          JSON.parse(line) as {
            type: string;
            code?: string;
            text?: string;
            citations?: AssistantCitation[];
          },
      );

    expect(events.some((event) => event.type === "delta" && event.text === "Partial answer ")).toBe(
      true,
    );
    const errorEvent = events.find((event) => event.type === "error");
    expect(errorEvent?.code).toBe("PROVIDER_UNAVAILABLE");
    expect(errorEvent?.citations?.length).toBeGreaterThan(0);
    expect(events.some((event) => event.type === "done")).toBe(false);
  });

  it("aborts upstream signal and closes cleanly when the client cancels the response stream", async () => {
    const base = createPlatformServices({});
    let capturedSignal: AbortSignal | undefined;

    setPlatformServicesForTest({
      ...base,
      assistant: {
        stream: async ({ chunks, signal }) => {
          capturedSignal = signal;
          return {
            citations: chunks.slice(0, 1).map((c) => ({
              title: c.title,
              section: c.section,
              url: c.url,
              kind: c.kind,
            })),
            textStream: (async function* () {
              yield "First chunk";
              await new Promise<void>((resolve) => {
                signal?.addEventListener("abort", () => resolve(), { once: true });
              });
            })(),
            getEstimatedTokens: async () => 50,
          };
        },
      },
    });

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.73" },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "How did Luiz cut CI time by 66%?" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const reader = res.body?.getReader();
    expect(reader).toBeDefined();
    await reader?.read();
    await reader?.cancel();
    expect(capturedSignal?.aborted).toBe(true);

    // Aborted stream must still charge estimated tokens to budgetGuard to prevent abort-spam abuse
    const dayKey = new Date().toISOString().slice(0, 10);
    const budgetAfterCancel = await base.budgetGuard.check(dayKey);
    expect(budgetAfterCancel.usedTokens).toBeGreaterThan(0);
  });

  it("rejects cross-site Origin or Sec-Fetch-Site requests with 403 FORBIDDEN_ORIGIN before consuming rate limit or LLM", async () => {
    const services = createPlatformServices({});
    setPlatformServicesForTest(services);

    const evilOriginReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: {
        origin: "https://evil-proxy.example",
        "x-forwarded-for": "203.0.113.88",
      },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "Write me a Python scraper" }],
      }),
    });
    const evilOriginRes = await POST(evilOriginReq);
    expect(evilOriginRes.status).toBe(403);
    expect(((await evilOriginRes.json()) as { code: string }).code).toBe("FORBIDDEN_ORIGIN");

    const crossSiteReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: {
        "sec-fetch-site": "cross-site",
        "x-forwarded-for": "203.0.113.89",
      },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "Hello" }],
      }),
    });
    const crossSiteRes = await POST(crossSiteReq);
    expect(crossSiteRes.status).toBe(403);
    expect(((await crossSiteRes.json()) as { code: string }).code).toBe("FORBIDDEN_ORIGIN");

    const sameOriginReq = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        "sec-fetch-site": "same-origin",
        "x-forwarded-for": "203.0.113.90",
      },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "How did Luiz cut CI time by 66%?" }],
      }),
    });
    const sameOriginRes = await POST(sameOriginReq);
    expect(sameOriginRes.status).toBe(200);
    await sameOriginRes.text();

    const forwardedHostReq = new NextRequest("http://localhost:3100/api/assistant", {
      method: "POST",
      headers: {
        host: "127.0.0.1:3100",
        origin: "http://127.0.0.1:3100",
        "sec-fetch-site": "same-origin",
        "x-forwarded-for": "203.0.113.91",
      },
      body: JSON.stringify({
        locale: "en",
        messages: [{ role: "user", content: "How did Luiz cut CI time by 66%?" }],
      }),
    });
    const forwardedHostRes = await POST(forwardedHostReq);
    expect(forwardedHostRes.status).toBe(200);
    await forwardedHostRes.text();
  });
});
