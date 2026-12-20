import { expect, it, vi } from "vitest";
import { redisRows, vercelRows } from "./providers";

const from = new Date("2026-12-18T12:00:00Z"),
  to = new Date("2026-12-19T12:00:00Z");
it("uses documented aggregate response, excludes index and flags hidden dimensions", async () => {
  const send = vi.fn().mockResolvedValue(
    Response.json({
      data: [
        { requestPath: "/en/blog", pageviews: 9 },
        { requestPath: "/en/blog/notes", pageviews: 3 },
        { requestPath: "Others", pageviews: 2 },
      ],
    }),
  );
  expect(
    await vercelRows(
      { ANALYTICS_PUBLIC_PROJECT_ID: "prj_fixture", ANALYTICS_READ_TOKEN: "fixture" },
      from,
      to,
      "requestPath",
      undefined,
      send,
    ),
  ).toEqual({ rows: [{ label: "/en/blog/notes", count: 3 }], limited: true });
  const url = send.mock.calls[0]?.[0] as URL;
  expect(url.searchParams.get("filter")).toContain("environment eq 'production'");
  expect(url.searchParams.get("since")).toBe(from.toISOString());
});
it("sums UTC buckets without substituting zero for a failed day", async () => {
  const cfg = {
    UPSTASH_REDIS_REST_URL: "https://redis.invalid",
    UPSTASH_REDIS_REST_READ_ONLY_TOKEN: "fixture",
  };
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json([{ result: ["cv:/en", "2"] }, { result: ["cv:/en", "3"] }]),
    )
    .mockResolvedValueOnce(Response.json([{ result: [] }, { error: "denied" }]));
  expect((await redisRows(cfg, from, to, send)).rows).toEqual([{ label: "cv:/en", count: 5 }]);
  await expect(redisRows(cfg, from, to, send)).rejects.toThrow();
});
