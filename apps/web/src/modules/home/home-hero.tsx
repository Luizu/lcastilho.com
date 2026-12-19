import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { MetricReveal } from "@/modules/career/metric-reveal";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";
import styles from "./home-hero.module.css";

export interface HomeHeroProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

const opening = {
  en: {
    cue: "A little about my work",
    lead: "From payment",
    closing: "to dispatch.",
    work: "I’ve built payment integrations, freight rules, and the tools store teams use to ship orders.",
    leadership:
      "I’ve also led teams and migrations, from designing the database to rolling it out in production.",
  },
  "pt-br": {
    cue: "Um pouco do meu trabalho",
    lead: "Do pagamento",
    closing: "ao despacho.",
    work: "Construí integrações de pagamento, regras de frete e ferramentas que as equipes das lojas usam para despachar pedidos.",
    leadership: "Também liderei equipes e migrações, da modelagem do banco à entrada em produção.",
  },
} as const;

export function HomeHero({ locale, dict }: HomeHeroProps) {
  const primaryResumeHref = getResumePdfPath(locale);
  const alternateResumeHref = getResumePdfPath(locale === "en" ? "pt-br" : "en");
  const content = opening[locale];

  return (
    <section className={styles.hero} aria-labelledby="opening-name">
      <div className={styles.nameStage} data-testid="hero-name-stage">
        <h1 id="opening-name" className={styles.name}>
          {dict.hero.name}
          <span className={styles.period}>.</span>
        </h1>
        <a href="#intro" className={styles.cue}>
          {content.cue}
          <span aria-hidden="true">↓</span>
        </a>
      </div>

      <Container>
        <section
          id="intro"
          className={styles.story}
          data-testid="hero-narrative"
          aria-labelledby="intro-title"
        >
          <h2 id="intro-title" className={styles.headline}>
            <span data-beat="lead">{content.lead}</span>{" "}
            <span data-beat="closing">{content.closing}</span>
          </h2>
          <div className={styles.storyCopy}>
            <p data-beat="work">{content.work}</p>
            <p data-beat="leadership">{content.leadership}</p>
          </div>
          <div className={styles.storyEnd}>
            <p className={styles.role}>{dict.hero.role}</p>
            <div className={styles.actions}>
              <a
                href="#cases"
                className="inline-flex h-[46px] items-center rounded-[6px] bg-accent px-5 text-sm font-semibold text-ink-inverse transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              >
                {dict.hero.ctaCases}
              </a>
              <a
                href={primaryResumeHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-resume-cta"
                className="inline-flex h-[46px] items-center rounded-[6px] border border-line-subtle bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:border-line-strong hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              >
                {dict.hero.ctaResume}
              </a>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex h-[46px] items-center rounded-[6px] px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              >
                {dict.hero.ctaContact}
              </Link>
            </div>

            <div className={styles.social}>
              <span>{dict.hero.locationLine}</span>
              <a
                href={alternateResumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                {dict.hero.alternateResumeLabel}
              </a>
              <a
                href="https://github.com/Luizu"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                GitHub ↗
              </a>
              <a
                href="https://linkedin.com/in/luiz-castilho"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </section>
        <div data-testid="hero-kpi-band" className={styles.kpis}>
          {dict.hero.kpis.map((kpi) => (
            <div key={kpi.label} className="space-y-1.5">
              <p
                className={`font-mono text-2xl leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[32px] ${
                  kpi.accent ? "text-accent" : "text-ink-primary"
                }`}
              >
                <MetricReveal value={kpi.value} locale={locale} />
              </p>
              <p className="text-[13px] leading-snug text-ink-tertiary">{kpi.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
