import type { ContentManifest } from "@portfolio/content";
import manifestJson from "@portfolio/content/generated/manifest.json";
import {
  hashClientIp,
  isMetricTargetType,
  type MetricTargetType,
  REACTION_TYPES,
} from "@portfolio/platform";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { extractClientIp, getPlatformServices } from "@/modules/platform/runtime";

const manifest = manifestJson as ContentManifest;

const metricActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("view") }),
  z.object({ action: z.literal("react"), reaction: z.enum(REACTION_TYPES) }),
]);

function isValidTarget(type: string, slug: string): type is MetricTargetType {
  if (!isMetricTargetType(type)) {
    return false;
  }
  switch (type) {
    case "case":
      return manifest.cases.en.includes(slug) || manifest.cases["pt-br"].includes(slug);
    case "blog":
      return manifest.blog.en.includes(slug) || manifest.blog["pt-br"].includes(slug);
    default: {
      const exhaustive: never = type;
      throw new Error(`Unhandled MetricTargetType: ${String(exhaustive)}`);
    }
  }
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ type: string; slug: string }> },
) {
  const started = performance.now();
  const { type, slug } = await context.params;
  if (!isValidTarget(type, slug)) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
  const services = getPlatformServices();
  const snapshot = await services.metrics.getSnapshot(type, slug, "metrics");
  await services.metrics.recordLatency("metrics", performance.now() - started);
  return NextResponse.json(snapshot);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ type: string; slug: string }> },
) {
  const started = performance.now();
  const { type, slug } = await context.params;
  if (!isValidTarget(type, slug)) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const services = getPlatformServices();
  const ipHash = hashClientIp(extractClientIp(request.headers), services.hashSalt);
  const limit = await services.rateLimiter.check("metrics:post", ipHash, 60, 300);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "RATE_LIMITED", retryAfterSec: limit.retryAfterSec },
      { status: 429 },
    );
  }

  const parsed = metricActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const payload = parsed.data;
  switch (payload.action) {
    case "view":
      await services.metrics.recordView(type, slug, ipHash);
      break;
    case "react":
      await services.metrics.recordReaction(type, slug, payload.reaction);
      break;
    default: {
      const exhaustive: never = payload;
      throw new Error(`Unhandled metric action: ${String(exhaustive)}`);
    }
  }

  await services.metrics.recordLatency("metrics", performance.now() - started);
  const snapshot = await services.metrics.getSnapshot(type, slug, "metrics");
  return NextResponse.json(snapshot);
}
