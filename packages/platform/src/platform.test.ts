import type { Redis } from "@upstash/redis";
import { describe, expect, it, vi } from "vitest";
import {
  ConsoleEmailSender,
  InMemoryBudgetGuard,
  InMemoryMetricsStore,
  InMemoryRateLimiter,
} from "./adapters/memory";
import {
  UpstashDailyBudgetGuard,
  UpstashMetricsStore,
  UpstashSlidingWindowLimiter,
} from "./adapters/upstash";
import { computePercentile, hashClientIp } from "./crypto";
import { createPlatformServices } from "./factory";

describe("@portfolio/platform core adapters", () => {
  it("hashes client IP deterministically without leaking raw IP", () => {
    const hash = hashClientIp("203.0.113.42", "salt-1");
    expect(hash).toHaveLength(24);
    expect(hash).not.toContain("203.0.113.42");
    expect(hash).toBe(hashClientIp("203.0.113.42", "salt-1"));
    expect(hash).not.toBe(hashClientIp("203.0.113.42", "salt-2"));
  });

  it("deduplicates views within 6h window and increments exhaustive reactions", async () => {
    const store = new InMemoryMetricsStore();
    await store.recordView("blog", "post-1", "hash-a");
    await store.recordView("blog", "post-1", "hash-a");
    await store.recordView("blog", "post-1", "hash-b");
    await store.recordReaction("blog", "post-1", "solid_arch");
    await store.recordReaction("blog", "post-1", "insightful");
    await store.recordReaction("blog", "post-1", "useful");
    await store.recordReaction("blog", "post-1", "solid_arch");
    await store.recordLatency("metrics", 12);
    await store.recordLatency("metrics", 24);

    const snap = await store.getSnapshot("blog", "post-1", "metrics");
    expect(snap.available).toBe(true);
    expect(snap.views).toBe(2);
    expect(snap.reactions).toEqual({
      insightful: 1,
      solid_arch: 2,
      useful: 1,
    });
    expect(snap.latencyP50Ms).toBe(12);
    expect(snap.latencyP95Ms).toBe(24);
  });

  it("caps latency samples to 50 entries and ignores non-finite values", async () => {
    const store = new InMemoryMetricsStore();
    for (let i = 1; i <= 60; i += 1) {
      await store.recordLatency("metrics", i);
    }
    await store.recordLatency("metrics", Number.NaN);
    const snap = await store.getSnapshot("case", "case-1", "metrics");
    // Most recent 50 samples are 11..60 -> p50 is 35
    expect(snap.latencyP50Ms).toBe(35);
    expect(snap.latencyP95Ms).toBe(58);
  });

  it("enforces sliding-window rate limits per route and ipHash", async () => {
    const limiter = new InMemoryRateLimiter();
    expect((await limiter.check("contact", "ip-1", 2, 60)).allowed).toBe(true);
    const second = await limiter.check("contact", "ip-1", 2, 60);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const blocked = await limiter.check("contact", "ip-1", 2, 60);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);

    // Independent route or ipHash stays allowed
    expect((await limiter.check("metrics", "ip-1", 2, 60)).allowed).toBe(true);
    expect((await limiter.check("contact", "ip-2", 2, 60)).allowed).toBe(true);

    // Edge case: zero maxRequests blocks immediately
    const zeroLimit = await limiter.check("contact", "ip-3", 0, 60);
    expect(zeroLimit.allowed).toBe(false);
  });

  it("enforces daily AI token cap in BudgetGuard per day key", async () => {
    const guard = new InMemoryBudgetGuard(1000);
    expect((await guard.check("2026-12-11")).allowed).toBe(true);
    await guard.consume("2026-12-11", -50);
    expect((await guard.check("2026-12-11")).usedTokens).toBe(0);

    await guard.consume("2026-12-11", 1000);
    const exhausted = await guard.check("2026-12-11");
    expect(exhausted.allowed).toBe(false);
    expect(exhausted.usedTokens).toBe(1000);

    // Different day starts fresh
    expect((await guard.check("2026-12-12")).allowed).toBe(true);
  });

  it("computes percentiles cleanly and handles empty/single inputs", () => {
    expect(computePercentile([50, 10, 40, 20, 30], 50)).toBe(30);
    expect(computePercentile([42], 95)).toBe(42);
    expect(computePercentile([], 95)).toBeNull();
  });

  it("falls back to memory and console adapters without env vars and detects prod mode", async () => {
    const devServices = createPlatformServices({});
    expect(devServices.mode.redis).toBe("memory");
    expect(devServices.mode.email).toBe("console");

    const consoleSender = new ConsoleEmailSender();
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const sent = await consoleSender.send({
      name: "Ana",
      email: "ana@example.com",
      message: "Interested in discussing a Staff role.",
      locale: "en",
    });
    expect(sent.ok).toBe(true);
    infoSpy.mockRestore();

    const prodServices = createPlatformServices({
      UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "token-123",
      RESEND_API_KEY: "re_test_123",
    });
    expect(prodServices.mode.redis).toBe("upstash");
    expect(prodServices.mode.email).toBe("resend");
  });

  it("degrades gracefully in UpstashMetricsStore when Redis throws", async () => {
    const failingRedis = {
      get: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      set: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      incr: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      hgetall: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      hincrby: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      lrange: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      lpush: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      ltrim: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
    } as unknown as Redis;

    const store = new UpstashMetricsStore(failingRedis);
    const snap = await store.getSnapshot("case", "ai-discovery-search", "metrics");
    expect(snap).toEqual({
      views: 0,
      reactions: { insightful: 0, solid_arch: 0, useful: 0 },
      latencyP50Ms: null,
      latencyP95Ms: null,
      available: false,
    });
    await expect(store.recordView("case", "ai-discovery-search", "hash-1")).resolves.toBe(0);
    await expect(
      store.recordReaction("case", "ai-discovery-search", "solid_arch"),
    ).resolves.toEqual({ insightful: 0, solid_arch: 0, useful: 0 });
    await expect(store.recordLatency("metrics", 15)).resolves.toBeUndefined();
  });

  it("fails open and self-heals orphaned TTL keys in UpstashSlidingWindowLimiter", async () => {
    const failingRedis = {
      incr: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      expire: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      ttl: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
    } as unknown as Redis;

    const failOpenLimiter = new UpstashSlidingWindowLimiter(failingRedis);
    await expect(failOpenLimiter.check("contact", "ip-hash-1", 3, 900)).resolves.toEqual({
      allowed: true,
      remaining: 3,
      retryAfterSec: 0,
    });

    const orphanedRedis = {
      incr: vi.fn().mockResolvedValue(4),
      ttl: vi.fn().mockResolvedValue(-1),
      expire: vi.fn().mockResolvedValue(1),
    } as unknown as Redis;

    const healingLimiter = new UpstashSlidingWindowLimiter(orphanedRedis);
    await expect(healingLimiter.check("contact", "ip-hash-2", 3, 900)).resolves.toEqual({
      allowed: false,
      remaining: 0,
      retryAfterSec: 900,
    });
    expect(orphanedRedis.expire).toHaveBeenCalledWith("rl:contact:ip-hash-2", 900);
  });

  it("fails closed on check and degrades consume silently in UpstashDailyBudgetGuard", async () => {
    const failingRedis = {
      get: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      incrby: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
      expire: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
    } as unknown as Redis;

    const guard = new UpstashDailyBudgetGuard(failingRedis, 50_000);
    await expect(guard.check("2026-12-11")).resolves.toEqual({
      allowed: false,
      usedTokens: 50_000,
      capTokens: 50_000,
    });
    await expect(guard.consume("2026-12-11", 1200)).resolves.toBe(0);
  });
});
