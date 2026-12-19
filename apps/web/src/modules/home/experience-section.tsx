import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { getExperienceTimeline, getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";
import styles from "./experience-section.module.css";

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

const cvLink =
  "inline-flex min-h-11 items-center rounded-md border border-line-subtle px-3.5 font-mono text-xs text-ink-primary hover:border-accent focus-visible:outline-accent";
const label = "font-mono text-xs uppercase tracking-wider text-ink-secondary";

export function ExperienceSection({
  locale,
  dict,
}: {
  readonly locale: Locale;
  readonly dict: Dictionary;
}) {
  const t = copy[locale];
  const entries = getExperienceTimeline(locale);
  const featured = [
    { company: "Stefanini LATAM", title: t.commerce, body: t.commerceBody },
    { company: "Pecege", title: t.platform, body: t.platformBody },
  ];
  const other = entries.filter((entry) => !featured.some((f) => f.company === entry.company));
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scroll-mt-24 border-t border-line-faint py-20 sm:py-24"
    >
      <Container>
        <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-accent">
              {dict.home.experienceIndex}
            </p>
            <h2
              id="experience-heading"
              className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl"
            >
              {dict.home.experienceTitle}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["pt-br", "en"] as const).map((lang) => (
              <a
                key={lang}
                className={cvLink}
                href={getResumePdfPath(lang)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {lang === "en" ? dict.home.resumeEnLabel : dict.home.resumePtLabel}
              </a>
            ))}
          </div>
        </header>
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
                <p className="mt-4 max-w-[60ch] leading-relaxed text-ink-secondary">
                  {chapter.body}
                </p>
                {i === 0 ? (
                  <div className="mt-7 grid gap-6 border-y border-line-faint py-5 sm:grid-cols-2">
                    <figure>
                      <figcaption className={label}>{t.receipt}</figcaption>
                      <p className="mt-3 text-xl font-medium tabular-nums text-ink-primary">
                        <span className="sr-only">{t.before}: </span>155 ms{" "}
                        <span aria-hidden="true">→</span>{" "}
                        <span className="sr-only">{t.after}: </span>39 ms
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
                        <span aria-hidden="true">→</span>{" "}
                        <span className="sr-only">{t.after}: </span>1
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
              </div>
            </li>
          ))}
        </ul>
        <Link
          href={`/${locale}/about`}
          className="inline-flex min-h-11 items-center font-mono text-xs font-medium text-accent hover:underline"
        >
          {dict.home.fullAboutLink}
        </Link>
      </Container>
    </section>
  );
}
