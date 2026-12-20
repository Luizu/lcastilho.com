import { afterEach, expect, it, vi } from "vitest";
import { classifyLink } from "@/modules/metrics/intent";
import { POST } from "./route";

vi.mock("@/modules/metrics/public-paths", () => ({
  publicMetricPaths: () => ["/pt-br", "/en/blog/notes"],
}));
const host = "https://example.org";
const req = (page: string, origin = host) =>
  new Request(`${host}/api/intent`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ kind: "cv", page }),
  });
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function active() {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_PORTFOLIO_CLICK_SOURCE", "upstash");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.invalid");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fixture");
}
it("recognizes only portfolio CV and contact actions", () => {
  expect(classifyLink("/resume/Luiz_Castilho_CV_PTBR.pdf", host)).toBe("cv");
  expect(classifyLink("/pt-br/contact", host)).toBe("contact");
  expect(classifyLink("https://example.org.evil/pt-br/contact", host)).toBeNull();
  expect(classifyLink("mailto:unrelated@example.org", host)).toBeNull();
});
it("preview and an alternative source never write", async () => {
  active();
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  for (const [environment, source] of [
    ["preview", "upstash"],
    ["production", "vercel"],
  ]) {
    vi.stubEnv("VERCEL_ENV", environment);
    vi.stubEnv("NEXT_PUBLIC_PORTFOLIO_CLICK_SOURCE", source);
    expect((await POST(req("/pt-br"))).status).toBe(404);
  }
  expect(send).not.toHaveBeenCalled();
});
it("rejects cross-origin, admin and arbitrary source paths", async () => {
  active();
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  expect((await POST(req("/pt-br", "https://other.invalid"))).status).toBe(403);
  for (const p of ["/admin", "/pt-br?q=private", "/en/blog/unknown"]) {
    expect((await POST(req(p))).status).toBe(400);
  }
  expect(send).not.toHaveBeenCalled();
});
it("records only a dated aggregate and expires it; failure does not claim success", async () => {
  active();
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ result: 1 }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal("fetch", send);
  expect((await POST(req("/en/blog/notes"))).status).toBe(204);
  expect(JSON.parse(send.mock.calls[0]?.[1].body)).toEqual([
    "EVAL",
    expect.any(String),
    1,
    expect.stringMatching(/^portfolio:intent:v1:/),
    expect.any(String),
    "cv:/en/blog/notes",
  ]);
  expect((await POST(req("/pt-br"))).status).toBe(503);
});

it("fails closed on saturation or denied command without a fallback write", async () => {
  active();
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ result: -1 }))
    .mockResolvedValueOnce(Response.json({ error: "denied" }));
  vi.stubGlobal("fetch", send);
  expect((await POST(req("/pt-br"))).status).toBe(429);
  expect((await POST(req("/pt-br"))).status).toBe(503);
  expect(send).toHaveBeenCalledTimes(2);
});
