import type { Redis } from "@upstash/redis";
import { computePercentile } from "../crypto";
import type {
  BudgetCheckResult,
  BudgetGuard,
  MetricsSnapshot,
  MetricsStore,
  MetricTargetType,
  RateLimiter,
  RateLimitResult,
  ReactionType,
} from "../types";

const EMPTY_REACTIONS: Record<ReactionType, number> = {
  insightful: 0,
  solid_arch: 0,
  useful: 0,
};

function toReactionField(reaction: ReactionType): ReactionType {
  switch (reaction) {
    case "insightful":
      return "insightful";
    case "solid_arch":
      return "solid_arch";
    case "useful":
      return "useful";
    default: {
      const exhaustive: never = reaction;
      throw new Error(`Unhandled ReactionType: ${String(exhaustive)}`);
    }
  }
}

export class UpstashMetricsStore implements MetricsStore {
  private readonly redis: Redis;

  constructor(redis: Redis) {
    this.redis = redis;
  }

  async getSnapshot(
    type: MetricTargetType,
    slug: string,
    routeKey: string,
  ): Promise<MetricsSnapshot> {
    try {
      const [viewsRaw, reactionsRaw, latencyRaw] = await Promise.all([
        this.redis.get<number>(`metrics:views:${type}:${slug}`),
        this.redis.hgetall<Record<string, number>>(`metrics:reactions:${type}:${slug}`),
        this.redis.lrange<number>(`telemetry:latency:${routeKey}`, 0, 49),
      ]);
      const samples = (latencyRaw ?? []).map(Number).filter((n) => Number.isFinite(n));
      return {
        views: Number(viewsRaw ?? 0),
        reactions: {
          insightful: Number(reactionsRaw?.insightful ?? 0),
          solid_arch: Number(reactionsRaw?.solid_arch ?? 0),
          useful: Number(reactionsRaw?.useful ?? 0),
        },
        latencyP50Ms: computePercentile(samples, 50),
        latencyP95Ms: computePercentile(samples, 95),
        available: true,
      };
    } catch {
      return {
        views: 0,
        reactions: { ...EMPTY_REACTIONS },
        latencyP50Ms: null,
        latencyP95Ms: null,
        available: false,
      };
    }
  }

  async recordView(type: MetricTargetType, slug: string, ipHash: string): Promise<number> {
    try {
      const dedupKey = `metrics:dedup:${ipHash}:${type}:${slug}`;
      const inserted = await this.redis.set(dedupKey, "1", { nx: true, ex: 21_600 });
      const viewsKey = `metrics:views:${type}:${slug}`;
      if (inserted === "OK") {
        return await this.redis.incr(viewsKey);
      }
      return Number((await this.redis.get<number>(viewsKey)) ?? 0);
    } catch {
      return 0;
    }
  }

  async recordReaction(
    type: MetricTargetType,
    slug: string,
    reaction: ReactionType,
  ): Promise<Record<ReactionType, number>> {
    try {
      const field = toReactionField(reaction);
      const hashKey = `metrics:reactions:${type}:${slug}`;
      await this.redis.hincrby(hashKey, field, 1);
      const updated = await this.redis.hgetall<Record<string, number>>(hashKey);
      return {
        insightful: Number(updated?.insightful ?? 0),
        solid_arch: Number(updated?.solid_arch ?? 0),
        useful: Number(updated?.useful ?? 0),
      };
    } catch {
      return { ...EMPTY_REACTIONS };
    }
  }

  async recordLatency(routeKey: string, durationMs: number): Promise<void> {
    if (!Number.isFinite(durationMs)) {
      return;
    }
    try {
      const listKey = `telemetry:latency:${routeKey}`;
      await this.redis.lpush(listKey, Math.max(1, Math.round(durationMs)));
      await this.redis.ltrim(listKey, 0, 49);
    } catch {
      // Degrade silently on transient Redis outages.
    }
  }
}

export class UpstashSlidingWindowLimiter implements RateLimiter {
  private readonly redis: Redis;

  constructor(redis: Redis) {
    this.redis = redis;
  }

  async check(
    route: string,
    ipHash: string,
    maxRequests: number,
    windowSec: number,
  ): Promise<RateLimitResult> {
    if (maxRequests <= 0) {
      return { allowed: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil(windowSec)) };
    }
    const key = `rl:${route}:${ipHash}`;
    const safeWindow = Math.max(1, Math.ceil(windowSec));
    try {
      const count = await this.redis.incr(key);
      if (count === 1) {
        await this.redis.expire(key, safeWindow);
      }
      if (count > maxRequests) {
        const ttl = await this.redis.ttl(key);
        if (ttl < 0) {
          await this.redis.expire(key, safeWindow);
          return {
            allowed: false,
            remaining: 0,
            retryAfterSec: safeWindow,
          };
        }
        return {
          allowed: false,
          remaining: 0,
          retryAfterSec: ttl > 0 ? ttl : safeWindow,
        };
      }
      return { allowed: true, remaining: Math.max(0, maxRequests - count), retryAfterSec: 0 };
    } catch {
      return { allowed: true, remaining: maxRequests, retryAfterSec: 0 };
    }
  }
}

export class UpstashDailyBudgetGuard implements BudgetGuard {
  private readonly redis: Redis;
  private readonly capTokens: number;

  constructor(redis: Redis, capTokens: number) {
    this.redis = redis;
    this.capTokens = Math.max(0, Math.round(capTokens));
  }

  async check(dayKey: string): Promise<BudgetCheckResult> {
    try {
      const usedTokens = Number((await this.redis.get<number>(`ai:budget:daily:${dayKey}`)) ?? 0);
      return { allowed: usedTokens < this.capTokens, usedTokens, capTokens: this.capTokens };
    } catch {
      return { allowed: false, usedTokens: this.capTokens, capTokens: this.capTokens };
    }
  }

  async consume(dayKey: string, tokens: number): Promise<number> {
    const safeTokens = Number.isFinite(tokens) ? Math.max(0, Math.round(tokens)) : 0;
    const key = `ai:budget:daily:${dayKey}`;
    try {
      const total = await this.redis.incrby(key, safeTokens);
      await this.redis.expire(key, 129_600);
      return total;
    } catch {
      return 0;
    }
  }
}
