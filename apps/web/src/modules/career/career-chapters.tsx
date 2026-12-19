import type { Locale } from "@portfolio/content";
import styles from "./career-chapters.module.css";
import { getExperienceTimeline } from "./timeline-data";

const copy = {
  en: {
    chapter: "Chapter",
    other: "Other experience",
    before: "Before",
    after: "After",
    commerce: "From checkout to the store floor",
    commerceBody:
      "I built the logistics module across checkout, back office and dispatch. Store teams can change shipping rules without a release and retry a dispatch without creating a second shipment.",
    receipt: "Time to print a POS receipt",
    dispatch: "Manual dispatch steps",
    platform: "A new foundation for an events platform",
    platformBody:
      "I led the move off Firebase, designed the relational model and mentored engineers through the migration. We shipped the new API in three months.",
    performance: "Query performance",
    stack: "New API and data model",
  },
  "pt-br": {
    chapter: "Capítulo",
    other: "Outras experiências",
    before: "Antes",
    after: "Depois",
    commerce: "Do checkout à operação da loja",
    commerceBody:
      "Construí o módulo de logística do checkout ao despacho, incluindo o backoffice. A operação passou a alterar regras de frete sem esperar um deploy e a repetir um despacho sem duplicar o envio.",
    receipt: "Tempo de impressão do cupom no PDV",
    dispatch: "Etapas manuais de despacho",
    platform: "Uma nova base para a plataforma de eventos",
    platformBody:
      "Liderei a migração do Firebase, modelei o banco relacional e mentorei o time durante a transição. Entregamos a nova API em três meses.",
    performance: "Desempenho das consultas",
    stack: "Nova API e modelo de dados",
  },
} as const satisfies Record<Locale, Record<string, string>>;

const label = "font-mono text-xs uppercase tracking-wider text-ink-secondary";

export function CareerChapters({
  locale,
  detailed = false,
}: {
  readonly locale: Locale;
  readonly detailed?: boolean;
}) {
  const t = copy[locale];
  const entries = getExperienceTimeline(locale);
  const featured = [
    { company: "Stefanini LATAM", title: t.commerce, body: t.commerceBody },
    { company: "Pecege", title: t.platform, body: t.platformBody },
  ];
  const detailsLabel = locale === "en" ? "Engineering details" : "Detalhes de engenharia";
  const other = entries.filter((entry) => !featured.some((f) => f.company === entry.company));
  return (
    <>
      {featured.map((chapter, i) => {
        const entry = entries.find((item) => item.company === chapter.company);
        if (!entry) return null;
        return (
          <article
            key={entry.company}
            className="grid items-start gap-5 border-t border-line-subtle py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12 md:py-14"
          >
            <header className="md:sticky md:top-24">
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-accent">
                {t.chapter} 0{i + 1}
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-ink-primary">
                {entry.company}
              </h3>
              {entry.client && <p className="text-sm text-ink-secondary">{entry.client}</p>}
              <p className="mt-3 text-sm text-ink-secondary">{entry.role}</p>
              <p className="mt-1 font-mono text-xs text-ink-secondary">
                {entry.period} · {entry.location}
              </p>
            </header>
            <div className="min-w-0">
              <h4 className="max-w-[22ch] text-3xl font-medium leading-tight tracking-tight text-ink-primary sm:text-4xl">
                {chapter.title}
              </h4>
              <p className="mt-4 max-w-[60ch] leading-relaxed text-ink-secondary">{chapter.body}</p>
              {i === 0 ? (
                <div className="mt-7 grid gap-6 border-y border-line-faint py-5 sm:grid-cols-2">
                  <figure>
                    <figcaption className={label}>{t.receipt}</figcaption>
                    <p className="mt-3 text-xl font-medium tabular-nums text-ink-primary">
                      <span className="sr-only">{t.before}: </span>155 ms{" "}
                      <span aria-hidden="true">→</span> <span className="sr-only">{t.after}: </span>
                      39 ms
                    </p>
                    <div aria-hidden="true" className={styles.bars}>
                      <i />
                      <i className={styles.receipt} />
                    </div>
                  </figure>
                  <figure>
                    <figcaption className={label}>{t.dispatch}</figcaption>
                    <p className="mt-3 text-xl font-medium tabular-nums text-ink-primary">
                      <span className="sr-only">{t.before}: </span>3{" "}
                      <span aria-hidden="true">→</span> <span className="sr-only">{t.after}: </span>
                      1
                    </p>
                    <div aria-hidden="true" className={styles.steps}>
                      <i />
                      <i />
                      <i />
                      <i className={styles.finalStep} />
                    </div>
                  </figure>
                </div>
              ) : (
                <dl className="mt-7 flex flex-wrap gap-x-12 gap-y-5 border-y border-line-faint py-5">
                  <div>
                    <dt className={label}>{t.stack}</dt>
                    <dd className="mt-2 font-medium text-ink-primary">NestJS + PostgreSQL</dd>
                  </div>
                  <div>
                    <dt className={label}>{t.performance}</dt>
                    <dd className="mt-2 text-xl font-medium text-accent">+40%</dd>
                  </div>
                </dl>
              )}
              {detailed && (
                <details className="mt-4 text-sm text-ink-secondary">
                  <summary className="cursor-pointer py-2 font-medium text-ink-primary">
                    {detailsLabel}
                  </summary>
                  <p className="mt-1 font-mono text-xs">{entry.stack.join(" · ")}</p>
                  <ul className="mt-3 list-disc space-y-2 pl-5">
                    {entry.highlights
                      .filter((_, index) => index !== 1 || entry.company !== "Stefanini LATAM")
                      .map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                  </ul>
                </details>
              )}
            </div>
          </article>
        );
      })}
      <h3 className="border-t border-line-subtle pt-8 text-xl font-medium text-ink-primary">
        {t.other}
      </h3>
      <ul className="my-5 divide-y divide-line-faint">
        {other.map((entry) => (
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
