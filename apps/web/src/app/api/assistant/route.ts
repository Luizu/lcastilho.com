import { type KnowledgeChunk, retrieveTopChunks } from "@portfolio/content";
import chunksJson from "@portfolio/content/generated/knowledge-chunks.json";
import { extractCitations, hashClientIp } from "@portfolio/platform";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { extractClientIp, getPlatformServices } from "@/modules/platform/runtime";
import { getSiteUrl } from "@/modules/seo/site-url";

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
const MIN_ABORT_TOKEN_CHARGE = 120;

function resolveAllowedOrigins(headers: Headers, requestUrl: string): Set<string> {
  const allowed = new Set<string>([getSiteUrl()]);
  let fallbackProtocol = "https:";

  try {
    const parsedUrl = new URL(requestUrl);
    allowed.add(parsedUrl.origin);
    fallbackProtocol = parsedUrl.protocol;
  } catch {
    // Ignore malformed request URLs; getSiteUrl() remains valid.
  }

  const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol =
    forwardedProto === "http" || forwardedProto === "https"
      ? `${forwardedProto}:`
      : fallbackProtocol;

  for (const rawHost of [headers.get("x-forwarded-host"), headers.get("host")]) {
    const host = rawHost?.split(",")[0]?.trim();
    if (!host) {
      continue;
    }
    try {
      allowed.add(new URL(`${protocol}//${host}`).origin);
    } catch {
      // Ignore malformed host headers.
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const normalized = vercelUrl.startsWith("http") ? vercelUrl : `https://${vercelUrl}`;
    try {
      allowed.add(new URL(normalized).origin);
    } catch {
      // Ignore malformed VERCEL_URL values.
    }
  }
  return allowed;
}

function isAllowedAssistantOrigin(headers: Headers, requestUrl: string): boolean {
  const fetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }

  const originHeader = headers.get("origin")?.trim();
  if (!originHeader) {
    return true;
  }

  try {
    const parsedOrigin = new URL(originHeader).origin;
    return resolveAllowedOrigins(headers, requestUrl).has(parsedOrigin);
  } catch {
    return false;
  }
}

function estimateFallbackTokens(
  messages: readonly { readonly content: string }[],
  chunks: readonly KnowledgeChunk[],
  streamedChars: number,
): number {
  const inputChars =
    messages.reduce((sum, item) => sum + item.content.length, 0) +
    chunks.reduce((sum, chunk) => sum + chunk.text.length, 0);
  return Math.max(MIN_ABORT_TOKEN_CHARGE, Math.ceil((inputChars + streamedChars) / 4));
}

export async function POST(request: NextRequest) {
  const started = performance.now();

  if (!isAllowedAssistantOrigin(request.headers, request.url)) {
    return NextResponse.json({ code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }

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

  let streamedChars = 0;
  let budgetCharged = false;
  const chargeBudgetOnce = async (tokens?: number): Promise<number> => {
    if (budgetCharged) {
      return 0;
    }
    budgetCharged = true;
    const amount =
      typeof tokens === "number" && Number.isFinite(tokens) && tokens > 0
        ? Math.round(tokens)
        : estimateFallbackTokens(parsed.data.messages, retrieved, streamedChars);
    await services.budgetGuard.consume(dayKey, amount);
    return amount;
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
            streamedChars += delta.length;
            enqueueJson(streamController, { type: "delta", text: delta });
          }
          if (cancelled || request.signal.aborted) {
            await chargeBudgetOnce();
            return;
          }
          if (controller.signal.aborted) {
            await chargeBudgetOnce();
            enqueueJson(streamController, {
              type: "error",
              code: "PROVIDER_UNAVAILABLE",
              citations: fallbackCitations,
            });
            return;
          }
          const tokens = await streamResult.getEstimatedTokens();
          if (cancelled || request.signal.aborted) {
            await chargeBudgetOnce(tokens);
            return;
          }
          await chargeBudgetOnce(tokens);
          const latencyMs = Math.round(performance.now() - started);
          await services.metrics.recordLatency("assistant", latencyMs);
          enqueueJson(streamController, { type: "done", latencyMs, tokens });
        } catch {
          await chargeBudgetOnce();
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
      async cancel() {
        cancelled = true;
        cleanup();
        controller.abort();
        await chargeBudgetOnce();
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
