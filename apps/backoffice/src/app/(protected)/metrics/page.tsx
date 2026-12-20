import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminActor } from "@/modules/auth/access";
import { Shell } from "@/modules/editor/Shell";
import { dashboard } from "@/modules/metrics/dashboard";
import type { Section } from "@/modules/metrics/report";
import styles from "./metrics.module.css";

export const dynamic = "force-dynamic";
const number = new Intl.NumberFormat("pt-BR");
const stamp = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
const empty: Section = { state: "unavailable", rows: [], since: null };
const coverage = (data: Section) =>
  data.state === "unavailable"
    ? "Fonte indisponível"
    : data.state === "partial"
      ? "Cobertura parcial"
      : "Período coberto";
const emptyLabel = (data: Section) =>
  data.state === "unavailable"
    ? "Não há dados verificáveis desta fonte."
    : data.state === "partial"
      ? "Nenhuma ocorrência na parte observada."
      : "Nenhuma ocorrência no período.";
function total(data: Section, prefix = "") {
  const result = data.rows
    .filter((r) => r.label.startsWith(prefix))
    .reduce((sum, r) => sum + r.count, 0);
  return data.state === "unavailable" || (data.state === "partial" && result === 0)
    ? "—"
    : (data.state === "partial" ? "≥ " : "") + number.format(result);
}
function Ranking({
  title,
  description,
  data,
}: {
  title: string;
  description: string;
  data: Section;
}) {
  const max = Math.max(1, ...data.rows.map((r) => r.count));
  return (
    <section className={styles.panel}>
      <div className={styles.sectionHead}>
        <h2>{title}</h2>
        <small>{coverage(data)}</small>
      </div>
      <p>{description}</p>
      {data.rows.length ? (
        <ol className={styles.ranks}>
          {data.rows.slice(0, 10).map(({ label, count }) => (
            <li key={label}>
              <span title={label}>
                {label.replace(/^cv:/, "CV · ").replace(/^contact:/, "Contato · ")}
              </span>
              <b>{number.format(count)}</b>
              <div className={styles.rankTrack} aria-hidden="true">
                <div style={{ width: `${(count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p>{emptyLabel(data)}</p>
      )}
      {data.since && (
        <small className={styles.start}>Dados de {stamp(data.since)} em diante · UTC</small>
      )}
    </section>
  );
}
export default async function Metrics({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const actor = await getAdminActor();
  if (!actor) redirect("/login");
  const days = (await searchParams).days === "30" ? 30 : 7;
  const [content = empty, sources = empty, clicks = empty, traffic = empty] = await dashboard(
    days,
    actor.demo,
  );
  const series = [...traffic.rows].sort((a, b) => a.label.localeCompare(b.label));
  const maximum = Math.max(1, ...series.map((row) => row.count));
  const first = series[0],
    last = series.at(-1);
  const buckets = new Map(series.map((row) => [row.label, row.count]));
  const positions =
    first && last
      ? Array.from(
          {
            length: Math.min(
              30,
              Math.round((Date.parse(last.label) - Date.parse(first.label)) / 86400000) + 1,
            ),
          },
          (_, i) => {
            const label = new Date(Date.parse(first.label) + i * 86400000)
              .toISOString()
              .slice(0, 10);
            return { label, count: buckets.get(label) };
          },
        )
      : [];
  return (
    <Shell section="Métricas">
      <div className={styles.screen}>
        <header className={styles.hero}>
          <div>
            <small>01 / ANÁLISE DE AUDIÊNCIA</small>
            <h1>Métricas</h1>
            <p>O que as pessoas leem e onde decidem clicar.</p>
          </div>
          <div className={styles.controls}>
            <small>{actor.demo ? "DEMONSTRAÇÃO · DADOS FICTÍCIOS" : "PRODUÇÃO · UTC"}</small>
            <nav aria-label="Período">
              {([7, 30] as const).map((n) => (
                <Link
                  key={n}
                  href={`/metrics?days=${n}`}
                  aria-current={days === n ? "page" : undefined}
                >
                  {n} dias
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <div className={styles.cards}>
          {[
            { label: "Visualizações", data: traffic, detail: "Páginas do portfólio", prefix: "" },
            {
              label: "Cliques no CV",
              data: clicks,
              detail: "Aberturas do link, não downloads",
              prefix: "cv:",
            },
            {
              label: "Cliques em contato",
              data: clicks,
              detail: "Intenções, não mensagens enviadas",
              prefix: "contact:",
            },
          ].map(({ label, data, detail, prefix }) => (
            <section className={styles.card} key={label}>
              <h2>{label}</h2>
              <strong>{total(data, prefix)}</strong>
              <span>{detail}</span>
              <small>{coverage(data)}</small>
            </section>
          ))}
        </div>
        <section className={styles.panel}>
          <div className={styles.sectionHead}>
            <h2>Tráfego ao longo do tempo</h2>
            <small>VISUALIZAÇÕES / DIA</small>
          </div>
          <p>
            UTC, incluindo o dia atual ainda em andamento. Só aparecem dias retornados pela fonte.
          </p>
          {first && last ? (
            <>
              <ol className={styles.plot} aria-label="Visualizações diárias">
                {positions.map(({ label, count }) =>
                  count === undefined ? (
                    <li key={label} aria-hidden="true" />
                  ) : (
                    <li
                      key={label}
                      title={`${stamp(label)}: ${number.format(count)}`}
                      aria-label={`${stamp(label)}: ${number.format(count)}`}
                    >
                      <div style={{ height: `${(count / maximum) * 100}%` }} />
                    </li>
                  ),
                )}
              </ol>
              <div className={styles.axis}>
                <span>{stamp(first.label)}</span>
                <span>{stamp(last.label)}</span>
              </div>
            </>
          ) : (
            <p>{emptyLabel(traffic)}</p>
          )}
        </section>
        <div className={styles.split}>
          <Ranking
            title="Origens das visitas"
            description="Visualizações por domínio de referência."
            data={sources}
          />
          <Ranking
            title="Cases e artigos"
            description="Páginas mais vistas, não leitores únicos."
            data={content}
          />
        </div>
        <Ranking
          title="Páginas que geraram cliques"
          description="CV e contato, por página de origem."
          data={clicks}
        />
      </div>
    </Shell>
  );
}
