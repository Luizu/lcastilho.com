import { redisRows, vercelRows } from "./providers";
import { type Section, section, type WindowDays } from "./report";
export async function dashboard(
  days: WindowDays,
  demo: boolean,
  until = new Date(),
): Promise<Section[]> {
  if (demo) {
    const since = new Date(
      Date.UTC(until.getUTCFullYear(), until.getUTCMonth(), until.getUTCDate() - days + 1),
    ).toISOString();
    const daily = Array.from({ length: days }, (_, index) => {
      const day = new Date(Date.parse(since) + index * 86400000);
      const seed = Math.floor(+day / 86400000) % 181;
      return {
        label: day.toISOString().slice(0, 10),
        count: index === days - 1 ? 46 : 62 + ((seed * 43 + 23) % 113) + (seed % 5 === 2 ? 65 : 0),
      };
    });
    const visits = daily.reduce((acc, row) => acc + row.count, 0);
    const make = (weights: [string, number][]): Section => ({
      state: "ready",
      since,
      rows: weights.map(([label, share]) => ({ label, count: Math.floor(visits * share) })),
    });
    const refs = make([
      ["Direto / não informado", 0.42],
      ["linkedin.com", 0.29],
      ["google.com", 0.19],
      ["github.com", 0.1],
    ]);
    const direct = refs.rows[0];
    if (direct) direct.count += visits - refs.rows.reduce((acc, row) => acc + row.count, 0);
    return [
      make([
        ["/pt-br/cases/logistica", 0.24],
        ["/en/blog/engineering-notes", 0.17],
        ["/pt-br/blog/arquitetura-eventos", 0.11],
        ["/en/cases/checkout", 0.08],
      ]),
      refs,
      make([
        ["cv:/pt-br", 0.016],
        ["contact:/en/about", 0.008],
        ["cv:/en/cases/checkout", 0.006],
        ["contact:/pt-br/blog/arquitetura-eventos", 0.004],
      ]),
      { state: "ready", since, rows: daily },
    ];
  }
  const cfg = process.env;
  return Promise.all([
    ...(["requestPath", "referrerHostname"] as const).map((by) =>
      section(days, until, cfg.ANALYTICS_VISITS_SINCE_UTC, (s, u) => vercelRows(cfg, s, u, by)),
    ),
    section(days, until, cfg.ANALYTICS_CLICKS_SINCE_UTC, async (s, u) => {
      if (cfg.NEXT_PUBLIC_PORTFOLIO_CLICK_SOURCE === "upstash") return redisRows(cfg, s, u);
      if (cfg.NEXT_PUBLIC_PORTFOLIO_CLICK_SOURCE !== "vercel") throw Error("Source not activated");
      const results = await Promise.all(
        (["cv", "contact"] as const).map(async (kind) => {
          const data = await vercelRows(cfg, s, u, "requestPath", kind);
          return { ...data, rows: data.rows.map((r) => ({ ...r, label: `${kind}:${r.label}` })) };
        }),
      );
      return { rows: results.flatMap((x) => x.rows), limited: results.some((x) => x.limited) };
    }),
    section(days, until, cfg.ANALYTICS_VISITS_SINCE_UTC, (s, u) => vercelRows(cfg, s, u, "day")),
  ]);
}
