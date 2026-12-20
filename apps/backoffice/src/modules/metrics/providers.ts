import type { Result, Row } from "./report";

type Config = Record<string, string | undefined>;
type Dimension = "requestPath" | "referrerHostname" | "day";
export async function vercelRows(
  cfg: Config,
  since: Date,
  until: Date,
  by: Dimension,
  event?: "cv" | "contact",
  request = fetch,
): Promise<Result> {
  const {
    ANALYTICS_READ_TOKEN: token,
    ANALYTICS_PUBLIC_PROJECT_ID: project,
    ANALYTICS_TEAM_ID: team,
  } = cfg;
  if (!token || !project) throw Error("Source not configured");
  const endpoint = new URL(
    `https://api.vercel.com/v1/query/web-analytics/${event ? "events" : "visits"}/aggregate`,
  );
  const filter = [
    "environment eq 'production'",
    ...(event ? [`eventName eq 'portfolio_${event}'`] : []),
  ].join(" and ");
  endpoint.search = new URLSearchParams({
    projectId: project,
    ...(team ? { teamId: team } : {}),
    by,
    since: since.toISOString(),
    until: until.toISOString(),
    limit: "100",
    filter,
  }).toString();
  const response = await request(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw Error("Analytics unavailable");
  const payload = await response.json();
  if (!Array.isArray(payload.data)) throw Error("Unexpected analytics schema");
  let limited = false;
  const rows: Row[] = [];
  const seenDays = new Set<string>();
  const fromDay = since.toISOString().slice(0, 10);
  const toDay = until.toISOString().slice(0, 10);
  for (const entry of payload.data) {
    const count = entry[event ? "count" : "pageviews"];
    const label = by === "day" ? entry.timestamp : entry[by];
    if (by === "day") {
      if (typeof label !== "string" || !/^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/.test(label))
        throw Error("Invalid daily bucket");
      const day = label.slice(0, 10);
      const date = new Date(label);
      if (
        !Number.isFinite(+date) ||
        date.toISOString().slice(0, 10) !== day ||
        day < fromDay ||
        day > toDay ||
        seenDays.has(day)
      )
        throw Error("Invalid or duplicate daily bucket");
      seenDays.add(day);
    }
    if (!Number.isSafeInteger(count) || count < 0) throw Error("Invalid count");
    if (typeof label === "string" && /^\(?others?\)?$/i.test(label)) {
      limited = true;
      continue;
    }
    if (by === "referrerHostname" && (label === null || label === "")) {
      rows.push({ label: "Direto / não informado", count });
      continue;
    }
    if (typeof label !== "string") throw Error("Invalid dimension");
    if (
      by === "requestPath" &&
      !(
        event
          ? /^\/(en|pt-br)(\/(about|contact|blog|cases)(\/[a-z0-9-]+)?)?$/
          : /^\/(en|pt-br)\/(blog|cases)\/[a-z0-9-]+$/
      ).test(label)
    )
      continue;
    if (by === "referrerHostname" && !/^[a-z\d.:-]{1,254}$/i.test(label)) {
      limited = true;
      continue;
    }
    rows.push({ label: by === "day" ? label.slice(0, 10) : label, count });
  }
  return { rows, limited };
}

export async function redisRows(
  cfg: Config,
  since: Date,
  until: Date,
  request = fetch,
): Promise<Result> {
  const url = cfg.UPSTASH_REDIS_REST_URL,
    token = cfg.UPSTASH_REDIS_REST_READ_ONLY_TOKEN;
  if (!url || !token) throw Error("Counter not configured");
  const dates: string[] = [];
  for (
    const d = new Date(`${since.toISOString().slice(0, 10)}T00:00:00Z`);
    +d <= +until;
    d.setUTCDate(d.getUTCDate() + 1)
  )
    dates.push(d.toISOString().slice(0, 10));
  const result = await request(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(dates.map((date) => ["HGETALL", `portfolio:intent:v1:${date}`])),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!result.ok) throw Error("Counter unavailable");
  const payload = await result.json();
  if (!Array.isArray(payload) || payload.length !== dates.length) throw Error("Invalid batches");
  let limited = false;
  const totals = new Map<string, number>();
  for (const row of payload) {
    if (row.error || !Array.isArray(row.result) || row.result.length % 2 !== 0)
      throw Error("Invalid day");
    for (let i = 0; i < row.result.length; i += 2) {
      const key = row.result[i],
        value = row.result[i + 1];
      if (key === "_minute" || key === "_used") continue;
      if (key === "_limited" && String(value) === "1") {
        limited = true;
        continue;
      }
      if (
        typeof key !== "string" ||
        !/^(cv|contact):\/(?:en|pt-br)(?:\/(?:about|contact|blog|cases)(?:\/[a-z0-9-]+)?)?$/.test(
          key,
        ) ||
        !/^\d+$/.test(String(value))
      )
        throw Error("Invalid counter");
      totals.set(key, (totals.get(key) ?? 0) + Number(value));
    }
  }
  return { rows: [...totals].map(([label, count]) => ({ label, count })), limited };
}
