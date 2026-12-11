import { type KnowledgeChunk, retrieveTopChunks } from "@portfolio/content";
import chunksJson from "@portfolio/content/generated/knowledge-chunks.json";
import { extractCitations, hashClientIp } from "@portfolio/platform";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { extractClientIp, getPlatformServices } from "@/modules/platform/runtime";

const knowledgeChunks = chunksJson as KnowledgeChunk[];

const assistantRequestSchema = z.object({
  locale: z.enum(["en", "pt-br"]),
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(600) }),
        z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(3000) }),
      ]),
    )
    .min(1)
    .max(10),
});

const ASSISTANT_RATE_LIMIT_MAX = 12;
const ASSISTANT_RATE_LIMIT_WINDOW_SEC = 600;
const ASSISTANT_TIMEOUT_MS = 15_000;

export async function POST(request: NextRequest) {
  const started = performance.now();
  const parsed = assistantRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ code: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const latestUserMessage = [...parsed.data.messages].reverse().find((m) => m.role === "user");
  if (!latestUserMessage) {
    return NextResponse.json({ code: "MISSING_USER_MESSAGE" }, { status: 400 });
  }

  const retrieved = retrieveTopChunks(
    knowledgeChunks,
    latestUserMessage.content,
    parsed.data.locale,
    5,
  ).map((hit) => hit.chunk);
  const fallbackCitations = extractCitations(retrieved);

  const services = getPlatformServices();
  const ipHash = hashClientIp(extractClientIp(request.headers), services.hashSalt);
  const rate = await services.rateLimiter.check(
    "assistant",
    ipHash,
    ASSISTANT_RATE_LIMIT_MAX,
    ASSISTANT_RATE_LIMIT_WINDOW_SEC,
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        retryAfterSec: rate.retryAfterSec,
        citations: fallbackCitations,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
        },
      },
    );
  }

  const dayKey = new Date().toISOString().slice(0, 10);
  const budget = await services.budgetGuard.check(dayKey);
  if (!budget.allowed) {
    return NextResponse.json(
      {
        code: "BUDGET_EXCEEDED",
        citations: fallbackCitations,
      },
      { status: 503 },
    );
  }

  const controller = new AbortController();
  const onRequestAbort = () => controller.abort();
  if (request.signal.aborted) {
    controller.abort();
  } else {
    request.signal.addEventListener("abort", onRequestAbort, { once: true });
  }
  const timeout = setTimeout(() => controller.abort(), ASSISTANT_TIMEOUT_MS);

  const cleanup = () => {
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", onRequestAbort);
  };

  try {
    const streamResult = await services.assistant.stream({
      locale: parsed.data.locale,
      messages: parsed.data.messages,
      chunks: retrieved,
      signal: controller.signal,
    });

    const encoder = new TextEncoder();
    let cancelled = false;
    let closed = false;

    const enqueueJson = (
      streamController: ReadableStreamDefaultController<Uint8Array>,
      payload: unknown,
    ) => {
      if (cancelled || closed) {
        return;
      }
      try {
        streamController.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
      } catch {
        closed = true;
      }
    };

    const closeStream = (streamController: ReadableStreamDefaultController<Uint8Array>) => {
      if (cancelled || closed) {
        return;
      }
      closed = true;
      try {
        streamController.close();
      } catch {
        // Ignore if runtime already closed or errored the controller.
      }
    };

    const readable = new ReadableStream<Uint8Array>({
      async start(streamController) {
        try {
          enqueueJson(streamController, {
            type: "citations",
            citations: streamResult.citations,
          });
          for await (const delta of streamResult.textStream) {
            if (cancelled || controller.signal.aborted) {
              break;
            }
            enqueueJson(streamController, { type: "delta", text: delta });
          }
          if (cancelled || request.signal.aborted) {
            return;
          }
          if (controller.signal.aborted) {
            enqueueJson(streamController, {
              type: "error",
              code: "PROVIDER_UNAVAILABLE",
              citations: fallbackCitations,
            });
            return;
          }
          const tokens = await streamResult.getEstimatedTokens();
          if (cancelled || request.signal.aborted) {
            return;
          }
          await services.budgetGuard.consume(dayKey, tokens);
          const latencyMs = Math.round(performance.now() - started);
          await services.metrics.recordLatency("assistant", latencyMs);
          enqueueJson(streamController, { type: "done", latencyMs, tokens });
        } catch {
          if (!cancelled && !request.signal.aborted) {
            enqueueJson(streamController, {
              type: "error",
              code: "PROVIDER_UNAVAILABLE",
              citations: fallbackCitations,
            });
          }
        } finally {
          cleanup();
          closeStream(streamController);
        }
      },
      cancel() {
        cancelled = true;
        cleanup();
        controller.abort();
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    cleanup();
    return NextResponse.json(
      {
        code: "PROVIDER_UNAVAILABLE",
        citations: fallbackCitations,
      },
      { status: 503 },
    );
  }
}
