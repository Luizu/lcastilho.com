import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { resetPlatformServicesForTest } from "@/modules/platform/runtime";
import { GET, POST } from "./route";

describe("/api/metrics/[type]/[slug]", () => {
  beforeEach(() => {
    resetPlatformServicesForTest();
  });

  it("rejects unknown slug and invalid type with 404 to prevent Redis key pollution", async () => {
    const unknownBlog = new NextRequest("http://localhost:3000/api/metrics/blog/non-existent");
    const res1 = await GET(unknownBlog, {
      params: Promise.resolve({ type: "blog", slug: "non-existent" }),
    });
    expect(res1.status).toBe(404);

    const invalidType = new NextRequest("http://localhost:3000/api/metrics/unknown/some-slug", {
      method: "POST",
      body: JSON.stringify({ action: "view" }),
    });
    const res2 = await POST(invalidType, {
      params: Promise.resolve({ type: "unknown", slug: "some-slug" }),
    });
    expect(res2.status).toBe(404);
  });

  it("returns 400 on invalid metric action payload", async () => {
    const slug = "omnichannel-logistics-unified-commerce";
    const req = new NextRequest(`http://localhost:3000/api/metrics/case/${slug}`, {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.10" },
      body: JSON.stringify({ action: "react", reaction: "unknown_reaction" }),
    });
    const res = await POST(req, { params: Promise.resolve({ type: "case", slug }) });
    expect(res.status).toBe(400);
  });

  it("increments view (deduplicated per IP) and exhaustive reactions for a valid case slug", async () => {
    const slug = "omnichannel-logistics-unified-commerce";
    const postView1 = new NextRequest(`http://localhost:3000/api/metrics/case/${slug}`, {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.99" },
      body: JSON.stringify({ action: "view" }),
    });
    expect(
      (await POST(postView1, { params: Promise.resolve({ type: "case", slug }) })).status,
    ).toBe(200);

    // Same IP within 6h does not double count
    const postView2 = new NextRequest(`http://localhost:3000/api/metrics/case/${slug}`, {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.99" },
      body: JSON.stringify({ action: "view" }),
    });
    await POST(postView2, { params: Promise.resolve({ type: "case", slug }) });

    const postReact = new NextRequest(`http://localhost:3000/api/metrics/case/${slug}`, {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.99" },
      body: JSON.stringify({ action: "react", reaction: "solid_arch" }),
    });
    const res = await POST(postReact, { params: Promise.resolve({ type: "case", slug }) });
    const body = (await res.json()) as {
      views: number;
      reactions: Record<string, number>;
      available: boolean;
    };
    expect(res.status).toBe(200);
    expect(body.available).toBe(true);
    expect(body.views).toBe(1);
    expect(body.reactions.solid_arch).toBe(1);
    expect(body.reactions.insightful).toBe(0);
    expect(body.reactions.useful).toBe(0);

    // GET snapshot returns persisted counts
    const getReq = new NextRequest(`http://localhost:3000/api/metrics/case/${slug}`);
    const getRes = await GET(getReq, { params: Promise.resolve({ type: "case", slug }) });
    const snap = (await getRes.json()) as { views: number; reactions: Record<string, number> };
    expect(getRes.status).toBe(200);
    expect(snap.views).toBe(1);
    expect(snap.reactions.solid_arch).toBe(1);
  });
});
