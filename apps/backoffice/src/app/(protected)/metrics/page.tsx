import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminActor } from "@/modules/auth/access";
import { Shell } from "@/modules/editor/Shell";
import { dashboard, panels } from "@/modules/metrics/dashboard";
import styles from "./metrics.module.css";

export const dynamic = "force-dynamic";
export default async function Metrics({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const actor = await getAdminActor();
  if (!actor) redirect("/login");
  const days = (await searchParams).days === "30" ? 30 : 7;
  const sections = await dashboard(days, actor.demo);
  return (
    <Shell section="Métricas">
      <div className={styles.screen}>
        <header>
          <small>PORTFÓLIO / TRÁFEGO</small>
          <h1>Métricas</h1>
          <p>Visitas ao site, artigos mais lidos e cliques no CV ou em contato.</p>
        </header>
        <div className={styles.toolbar}>
          <nav aria-label="Período">
            {([7, 30] as const).map((n) => (
              <Link
                key={n}
                aria-current={n === days ? "page" : undefined}
                href={`/metrics?days=${n}`}
              >
                {n} dias
              </Link>
            ))}
          </nav>
          <small>{actor.demo ? "DEMONSTRAÇÃO · DADOS FICTÍCIOS" : "PRODUÇÃO"} · UTC</small>
        </div>
        {sections
          .map((section, i) => ({ section, i }))
          .sort((a, b) => Number(b.i === 2) - Number(a.i === 2))
          .map(({ section, i }) => (
            <section className={styles.panel} key={panels[i]}>
              <h2>{panels[i]}</h2>
              <p>
                {
                  [
                    "Visualizações por página publicada, não leitores únicos.",
                    "Domínios de referência; navegação interna pode não informar origem.",
                    "Intenções por página de origem, não downloads concluídos nem mensagens enviadas.",
                  ][i]
                }
              </p>
              <small>
                {section.state === "unavailable"
                  ? "Fonte indisponível"
                  : section.state === "partial"
                    ? "Cobertura parcial"
                    : "Período coberto"}
                {section.since && ` · desde ${section.since.slice(0, 16).replace("T", " ")} UTC`}
              </small>
              {section.rows.length ? (
                <ol>
                  {section.rows.slice(0, 20).map(({ label, count }) => (
                    <li key={label}>
                      <span>
                        {label.replace(/^cv:/, "CV · ").replace(/^contact:/, "Contato · ")}
                      </span>
                      <b>{count.toLocaleString("pt-BR")}</b>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>
                  {section.state === "unavailable"
                    ? "Não há dados verificáveis desta fonte."
                    : section.state === "partial"
                      ? "Nenhuma ocorrência nos dados disponíveis."
                      : "0 ocorrências no período."}
                </p>
              )}
            </section>
          ))}
      </div>
    </Shell>
  );
}
