import { Redis } from "@upstash/redis";
import {
  DEFAULT_AI_MODEL_ID,
  DeterministicMockAssistantEngine,
  VercelAiSdkAssistantEngine,
} from "./adapters/assistant";
import {
  ConsoleEmailSender,
  InMemoryBudgetGuard,
  InMemoryMetricsStore,
  InMemoryRateLimiter,
} from "./adapters/memory";
import { ResendEmailSender } from "./adapters/resend";
import {
  UpstashDailyBudgetGuard,
  UpstashMetricsStore,
  UpstashSlidingWindowLimiter,
} from "./adapters/upstash";
import type { PlatformServices } from "./types";

export const DEFAULT_CONTACT_TO_EMAIL = "contato@lcastilho.com";
export const DEFAULT_CONTACT_FROM_EMAIL = "portfolio@lcastilho.com";

export function createPlatformServices(
  env: Record<string, string | undefined> = process.env,
): PlatformServices {
  const capTokens = Number(env.AI_DAILY_TOKEN_CAP) > 0 ? Number(env.AI_DAILY_TOKEN_CAP) : 150_000;
  const upstashUrl = env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  const resendApiKey = env.RESEND_API_KEY?.trim();
  const openAiApiKey = env.OPENAI_API_KEY?.trim();
  const aiModelId = env.AI_MODEL_ID?.trim() || DEFAULT_AI_MODEL_ID;

  const redis =
    upstashUrl && upstashToken ? new Redis({ url: upstashUrl, token: upstashToken }) : null;

  return {
    metrics: redis ? new UpstashMetricsStore(redis) : new InMemoryMetricsStore(),
    rateLimiter: redis ? new UpstashSlidingWindowLimiter(redis) : new InMemoryRateLimiter(),
    budgetGuard: redis
      ? new UpstashDailyBudgetGuard(redis, capTokens)
      : new InMemoryBudgetGuard(capTokens),
    emailSender: resendApiKey
      ? new ResendEmailSender(
          resendApiKey,
          env.CONTACT_TO_EMAIL?.trim() || DEFAULT_CONTACT_TO_EMAIL,
          env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_CONTACT_FROM_EMAIL,
        )
      : new ConsoleEmailSender(),
    assistant: openAiApiKey
      ? new VercelAiSdkAssistantEngine(openAiApiKey, aiModelId)
      : new DeterministicMockAssistantEngine(),
    hashSalt: env.METRICS_HASH_SALT?.trim() || "local-dev-salt",
    mode: {
      redis: redis ? "upstash" : "memory",
      email: resendApiKey ? "resend" : "console",
      ai: openAiApiKey ? "live" : "mock",
    },
  };
}
