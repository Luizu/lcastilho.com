import { publicMetricPaths } from "@/modules/metrics/public-paths";

// One key and one atomic command: no separate limiter can fail open.
const budgetedIncrement = `
local minute = redis.call("HGET", KEYS[1], "_minute")
if minute ~= ARGV[1] then redis.call("HSET", KEYS[1], "_minute", ARGV[1], "_used", 0) end
local used = tonumber(redis.call("HGET", KEYS[1], "_used") or "0")
if used >= 60 then redis.call("HSET", KEYS[1], "_limited", 1) return -1 end
redis.call("HINCRBY", KEYS[1], "_used", 1)
local count = redis.call("HINCRBY", KEYS[1], ARGV[2], 1)
redis.call("EXPIRE", KEYS[1], 3456000)
return count`;

export async function POST(req: Request) {
  if (
    process.env.VERCEL_ENV !== "production" ||
    process.env.NEXT_PUBLIC_PORTFOLIO_CLICK_SOURCE !== "upstash"
  )
    return new Response(null, { status: 404 });
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return new Response(null, { status: 503 });
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  const body = req.body?.getReader();
  if (!body) return new Response(null, { status: 400 });
  let input = "";
  const decoder = new TextDecoder();
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await body.read();
      if (done) break;
      size += value.length;
      if (size > 256) {
        await body.cancel();
        return new Response(null, { status: 413 });
      }
      input += decoder.decode(value, { stream: true });
    }
    const { kind, page } = JSON.parse(input + decoder.decode());
    if ((kind !== "cv" && kind !== "contact") || !publicMetricPaths().includes(page))
      return new Response(null, { status: 400 });
    const now = new Date();
    const key = `portfolio:intent:v1:${now.toISOString().slice(0, 10)}`;
    const result = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        "EVAL",
        budgetedIncrement,
        1,
        key,
        now.toISOString().slice(0, 16),
        `${kind}:${page}`,
      ]),
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });
    if (!result.ok) return new Response(null, { status: 503 });
    const data = await result.json();
    if (data?.result === -1)
      return new Response(null, { status: 429, headers: { "Retry-After": "60" } });
    if (data?.error || !Number.isSafeInteger(data?.result) || data.result < 1)
      return new Response(null, { status: 503 });
    return new Response(null, { status: 204 });
  } catch (err) {
    return new Response(null, { status: err instanceof SyntaxError ? 400 : 503 });
  }
}
