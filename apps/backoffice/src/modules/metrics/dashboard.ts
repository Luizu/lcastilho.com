import { redisRows, vercelRows } from "./providers";
import { type Section, section, type WindowDays } from "./report";
export const panels = [
  "Leituras de cases e artigos",
  "Origens das visitas",
  "Cliques em CV e contato",
] as const;
export async function dashboard(
  days: WindowDays,
  demo: boolean,
  until = new Date(),
): Promise<Section[]> {
  if (demo) {
    const since = new Date(
      Date.UTC(until.getUTCFullYear(), until.getUTCMonth(), until.getUTCDate() - days + 1),
    ).toISOString();
    const n = days === 7 ? 1 : 3;
    return [
      [
        ["/pt-br/cases/logistica", 84],
        ["/en/blog/engineering-notes", 37],
      ],
      [
        ["linkedin.com", 63],
        ["Direto / não informado", 31],
      ],
      [
        ["cv:/pt-br", 12],
        ["contact:/en/about", 5],
      ],
    ].map((group) => ({
      state: "ready",
      since,
      rows: group.map(([label, count]) => ({ label: String(label), count: Number(count) * n })),
    }));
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
          return { ...data, rows: data.rows.map((r) => ({ ...r, label: kind + ":" + r.label })) };
        }),
      );
      return { rows: results.flatMap((x) => x.rows), limited: results.some((x) => x.limited) };
    }),
  ]);
}
