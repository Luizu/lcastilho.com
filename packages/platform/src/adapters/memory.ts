import { computePercentile } from "../crypto";
import type {
  BudgetCheckResult,
  BudgetGuard,
  ContactEmailMessage,
  ContactSendResult,
  EmailSender,
  MetricsSnapshot,
  MetricsStore,
  MetricTargetType,
  RateLimiter,
  RateLimitResult,
  ReactionType,
} from "../types";

const DEDUP_WINDOW_MS = 6 * 60 * 60 * 1000;
const MAX_LATENCY_SAMPLES = 50;

export class InMemoryMetricsStore implements MetricsStore {
  private readonly views = new Map<string, number>();
  private readonly dedup = new Map<string, number>();
  private readonly reactions = new Map<string, Record<ReactionType, number>>();
  private readonly latencies = new Map<string, number[]>();

  private key(type: MetricTargetType, slug: string): string {
    return `${type}:${slug}`;
  }

  private getReactionsMap(k: string): Record<ReactionType, number> {
    return this.reactions.get(k) ?? { insightful: 0, solid_arch: 0, useful: 0 };
  }

  async getSnapshot(
    type: MetricTargetType,
    slug: string,
    routeKey: string,
  ): Promise<MetricsSnapshot> {
    const k = this.key(type, slug);
    const samples = this.latencies.get(routeKey) ?? [];
    return {
      views: this.views.get(k) ?? 0,
      reactions: { ...this.getReactionsMap(k) },
      latencyP50Ms: computePercentile(samples, 50),
      latencyP95Ms: computePercentile(samples, 95),
      available: true,
    };
  }

  async recordView(type: MetricTargetType, slug: string, ipHash: string): Promise<number> {
    const k = this.key(type, slug);
    const dedupKey = `${ipHash}:${k}`;
    const now = Date.now();
    const expiresAt = this.dedup.get(dedupKey);
    if (expiresAt && expiresAt > now) {
      return this.views.get(k) ?? 0;
    }
    this.dedup.set(dedupKey, now + DEDUP_WINDOW_MS);
    const next = (this.views.get(k) ?? 0) + 1;
    this.views.set(k, next);
    return next;
  }

  async recordReaction(
    type: MetricTargetType,
    slug: string,
    reaction: ReactionType,
  ): Promise<Record<ReactionType, number>> {
    const k = this.key(type, slug);
    const current = { ...this.getReactionsMap(k) };
    switch (reaction) {
      case "insightful":
        current.insightful += 1;
        break;
      case "solid_arch":
        current.solid_arch += 1;
        break;
      case "useful":
        current.useful += 1;
        break;
      default: {
        const exhaustive: never = reaction;
        throw new Error(`Unhandled ReactionType: ${String(exhaustive)}`);
      }
    }
    this.reactions.set(k, current);
    return { ...current };
  }

  async recordLatency(routeKey: string, durationMs: number): Promise<void> {
    if (!Number.isFinite(durationMs)) {
      return;
    }
    const existing = this.latencies.get(routeKey) ?? [];
    existing.unshift(Math.max(1, Math.round(durationMs)));
    this.latencies.set(routeKey, existing.slice(0, MAX_LATENCY_SAMPLES));
  }
}

export class InMemoryRateLimiter implements RateLimiter {
  private readonly hits = new Map<string, number[]>();

  async check(
    route: string,
    ipHash: string,
    maxRequests: number,
    windowSec: number,
  ): Promise<RateLimitResult> {
    if (maxRequests <= 0) {
      return { allowed: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil(windowSec)) };
    }
    const key = `${route}:${ipHash}`;
    const now = Date.now();
    const windowMs = Math.max(1, windowSec) * 1000;
    const recent = (this.hits.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, remaining: 0, retryAfterSec };
    }
    recent.push(now);
    this.hits.set(key, recent);
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - recent.length),
      retryAfterSec: 0,
    };
  }
}

export class InMemoryBudgetGuard implements BudgetGuard {
  private readonly usage = new Map<string, number>();
  private readonly capTokens: number;

  constructor(capTokens: number) {
    this.capTokens = Math.max(0, Math.round(capTokens));
  }

  async check(dayKey: string): Promise<BudgetCheckResult> {
    const usedTokens = this.usage.get(dayKey) ?? 0;
    return { allowed: usedTokens < this.capTokens, usedTokens, capTokens: this.capTokens };
  }

  async consume(dayKey: string, tokens: number): Promise<number> {
    const safeTokens = Number.isFinite(tokens) ? Math.max(0, Math.round(tokens)) : 0;
    const next = (this.usage.get(dayKey) ?? 0) + safeTokens;
    this.usage.set(dayKey, next);
    return next;
  }
}

export class ConsoleEmailSender implements EmailSender {
  async send(message: ContactEmailMessage): Promise<ContactSendResult> {
    console.info("[platform:console-email]", {
      from: message.email,
      name: message.name,
      company: message.company,
      locale: message.locale,
    });
    return { ok: true, messageId: `dev-${Date.now()}` };
  }
}
