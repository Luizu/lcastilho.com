import type { Locale } from "@portfolio/content";
import styles from "./career-chapters.module.css";
import { getExperienceTimeline } from "./timeline-data";

const work = {
  en: {
    others: "Other experience",
    details: "Engineering details",
    cue: "Scroll to explore the work",
    roles: [
      {
        company: "Stefanini LATAM",
        headline: "Commerce that works on the store floor.",
        cards: [
          [
            "Dispatch & freight",
            "3 → 1",
            "Replaced three manual dispatch steps with one retry-safe action. Operations could update freight rules without a deploy.",
            "Checkout|Freight rules|Dispatch",
          ],
          [
            "Payments & point of sale",
            "155 → 39 ms",
            "Cut receipt-print latency at the point of sale. I also handled payment integrations across multiple providers.",
            "155 ms|39 ms",
          ],
          [
            "Order history",
            "~349k",
            "Unified roughly 349,000 existing in-store orders with online purchase history across three services.",
            "In-store|Online|One history",
          ],
          [
            "AI in production",
            "Per tenant",
            "Built catalog search that turns a request into OpenSearch filters, with fallbacks and a spend cap for each tenant.",
            "Request|Catalog filters|Spend cap",
          ],
        ],
      },
      {
        company: "Pecege",
        headline: "New foundations, with the team along for the ride.",
        cards: [
          [
            "API & data migration",
            "+40%",
            "Led the move from Firebase to NestJS and PostgreSQL, designed the relational model and improved query performance.",
            "Firebase|NestJS|PostgreSQL",
          ],
          [
            "Technical leadership",
            "3 months",
            "Turned the migration into milestones, mentored engineers and worked with product on priorities. The new API shipped in three months.",
            "Priorities|Mentoring|Release",
          ],
          [
            "Infrastructure",
            "AWS + Docker",
            "Set up the team’s environments and rollback flows when there was no dedicated infrastructure team.",
            "Environment|Deploy|Rollback",
          ],
        ],
      },
    ],
  },
  "pt-br": {
    others: "Outras experiências",
    details: "Detalhes de engenharia",
    cue: "Role para ver o trabalho",
    roles: [
      {
        company: "Stefanini LATAM",
        headline: "Do checkout ao chão de loja.",
        cards: [
          [
            "Despacho e frete",
            "3 → 1",
            "Troquei três etapas manuais de despacho por uma ação que pode ser repetida sem duplicar o envio. A operação passou a alterar o frete sem deploy.",
            "Checkout|Regras de frete|Despacho",
          ],
          [
            "Pagamentos e PDV",
            "155 → 39 ms",
            "Reduzi a latência de impressão do cupom no PDV. Também integrei múltiplos provedores de pagamento.",
            "155 ms|39 ms",
          ],
          [
            "Histórico de pedidos",
            "~349 mil",
            "Unifiquei cerca de 349 mil pedidos já feitos em lojas físicas ao histórico online, cruzando três serviços.",
            "Loja física|Loja online|Histórico único",
          ],
          [
            "IA em produção",
            "Por cliente",
            "Construí uma busca que converte o pedido do usuário em filtros do OpenSearch, com fallback e limite de custo por cliente.",
            "Pedido|Filtros do catálogo|Limite de custo",
          ],
        ],
      },
      {
        company: "Pecege",
        headline: "Uma nova base, construída com o time.",
        cards: [
          [
            "Migração de API e dados",
            "+40%",
            "Liderei a migração do Firebase para NestJS e PostgreSQL, modelei o banco relacional e melhorei o desempenho das consultas.",
            "Firebase|NestJS|PostgreSQL",
          ],
          [
            "Liderança técnica",
            "3 meses",
            "Organizei as entregas da migração, mentorei engenheiros e alinhei prioridades com produto. A nova API entrou no ar em três meses.",
            "Prioridades|Mentoria|Entrega",
          ],
          [
            "Infraestrutura",
            "AWS + Docker",
            "Configurei os ambientes e os fluxos de rollback quando o time não tinha uma equipe de infraestrutura dedicada.",
            "Ambiente|Deploy|Rollback",
          ],
        ],
      },
    ],
  },
} as const;

export function CareerExperience({
  locale,
  detailed = false,
}: {
  readonly locale: Locale;
  readonly detailed?: boolean;
}) {
  const text = work[locale];
  const entries = getExperienceTimeline(locale);
  return (
    <>
      {text.roles.map((role, roleIndex) => {
        const entry = entries.find((item) => item.company === role.company);
        if (!entry) return null;
        return (
          <article key={role.company} data-testid="experience-story" className={styles.story}>
            <header className={styles.intro}>
              <p className={styles.introPeriod}>{entry.period}</p>
              <h3>
                {entry.company}
                {entry.client && <small>{entry.client}</small>}
              </h3>
              <p>
                {entry.role} · {entry.location}
              </p>
            </header>
            <div className={styles.runway} data-testid="experience-runway">
              <div className={styles.stage}>
                <div className={styles.stageHeading}>
                  <span>
                    {entry.company} <span className={styles.stagePeriod}>· {entry.period}</span>
                  </span>
                  <span className={styles.cue}>{text.cue} ↓</span>
                </div>
                <p className={styles.headline}>{role.headline}</p>
                <div className={styles.aperture}>
                  <div className={styles.rail} data-testid="experience-rail">
                    {role.cards.map(([title, metric, description, flow], i) => (
                      <div
                        key={title}
                        className={`${styles.card} ${(i + roleIndex) % 2 === 0 ? styles.paper : styles.ink}`}
                        data-testid="experience-card"
                      >
                        <p className={styles.index}>
                          0{i + 1} / {title}
                        </p>
                        <h4>{metric}</h4>
                        <p className={styles.description}>{description}</p>
                        {roleIndex === 0 && i === 1 ? (
                          <div className={styles.bars} aria-hidden="true">
                            <span />
                            <span />
                          </div>
                        ) : (
                          <div className={styles.flow} aria-hidden="true">
                            {flow.split("|").map((step) => (
                              <span key={step}>{step}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {detailed && (
              <details className="mb-9 text-sm text-ink-secondary">
                <summary className="cursor-pointer py-2 font-medium text-ink-primary">
                  {text.details}
                </summary>
                <p className="mt-1 font-mono text-xs">{entry.stack.join(" · ")}</p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {entry.highlights
                    .filter((_, i) => roleIndex !== 0 || i !== 1)
                    .map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                </ul>
              </details>
            )}
          </article>
        );
      })}
      <h3 className="border-t border-line-subtle pt-8 text-xl font-medium text-ink-primary">
        {text.others}
      </h3>
      <ul className="my-5 divide-y divide-line-faint">
        {entries
          .filter((entry) => !text.roles.some((role) => role.company === entry.company))
          .map((entry) => (
            <li
              key={entry.company}
              className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-x-12"
            >
              <div>
                <h4 className="font-semibold text-ink-primary">
                  {entry.company}
                  {entry.client && ` · ${entry.client}`}
                </h4>
                <p className="font-mono text-xs text-ink-secondary">
                  {entry.period} · {entry.location}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-ink-primary">{entry.role}</p>
                <p className="mt-1 max-w-[64ch] text-sm leading-relaxed text-ink-secondary">
                  {entry.summary}
                </p>
                {detailed && (
                  <p className="mt-2 font-mono text-xs text-ink-secondary">
                    {entry.stack.join(" · ")}
                  </p>
                )}
              </div>
            </li>
          ))}
      </ul>
    </>
  );
}
