export const METRIC_TARGET_TYPES = ["case", "blog"] as const;
export type MetricTargetType = (typeof METRIC_TARGET_TYPES)[number];

export function isMetricTargetType(value: string): value is MetricTargetType {
  return (METRIC_TARGET_TYPES as readonly string[]).includes(value);
}

export const REACTION_TYPES = ["insightful", "solid_arch", "useful"] as const;
export type ReactionType = (typeof REACTION_TYPES)[number];

export interface MetricsSnapshot {
  readonly views: number;
  readonly reactions: Readonly<Record<ReactionType, number>>;
  readonly latencyP50Ms: number | null;
  readonly latencyP95Ms: number | null;
  readonly available: boolean;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSec: number;
}

export interface BudgetCheckResult {
  readonly allowed: boolean;
  readonly usedTokens: number;
  readonly capTokens: number;
}

export interface ContactEmailMessage {
  readonly name: string;
  readonly email: string;
  readonly company?: string | undefined;
  readonly roleContext?: string | undefined;
  readonly message: string;
  readonly locale: "en" | "pt-br";
}

export type ContactSendResult =
  | { readonly ok: true; readonly messageId: string }
  | { readonly ok: false; readonly code: "PROVIDER_ERROR"; readonly detail: string };

export interface MetricsStore {
  getSnapshot(type: MetricTargetType, slug: string, routeKey: string): Promise<MetricsSnapshot>;
  recordView(type: MetricTargetType, slug: string, ipHash: string): Promise<number>;
  recordReaction(
    type: MetricTargetType,
    slug: string,
    reaction: ReactionType,
  ): Promise<Record<ReactionType, number>>;
  recordLatency(routeKey: string, durationMs: number): Promise<void>;
}

export interface RateLimiter {
  check(
    route: string,
    ipHash: string,
    maxRequests: number,
    windowSec: number,
  ): Promise<RateLimitResult>;
}

export interface BudgetGuard {
  check(dayKey: string): Promise<BudgetCheckResult>;
  consume(dayKey: string, tokens: number): Promise<number>;
}

export interface EmailSender {
  send(message: ContactEmailMessage): Promise<ContactSendResult>;
}

export interface PlatformServices {
  readonly metrics: MetricsStore;
  readonly rateLimiter: RateLimiter;
  readonly budgetGuard: BudgetGuard;
  readonly emailSender: EmailSender;
  readonly hashSalt: string;
  readonly mode: {
    readonly redis: "upstash" | "memory";
    readonly email: "resend" | "console";
  };
}
