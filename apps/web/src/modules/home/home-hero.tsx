import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { MetricReveal } from "@/modules/career/metric-reveal";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";
import { HeroSequence } from "./hero-sequence";
import styles from "./home-hero.module.css";

export interface HomeHeroProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

const opening = {
  en: {
    cue: "A little about my work",
    title: ["Senior Full Stack", "& AI Engineer"],
    work: "I’m Luiz. For over six years, I’ve built software with product teams, from payment integrations and store operations to AI-powered search.",
    leadership:
      "I’ve led engineering teams, mentored developers, and taken migrations from database design to production.",
  },
  "pt-br": {
    cue: "Um pouco do meu trabalho",
    title: ["Engenheiro Full Stack", "Sênior & IA"],
    work: "Sou Luiz. Há mais de seis anos construo software com times de produto, de integrações de pagamento e sistemas de loja à busca com IA.",
    leadership:
      "Já liderei times de engenharia, mentorei desenvolvedores e conduzi migrações da modelagem do banco à produção.",
  },
} as const;

export function HomeHero({ locale, dict }: HomeHeroProps) {
  const primaryResumeHref = getResumePdfPath(locale);
  const alternateResumeHref = getResumePdfPath(locale === "en" ? "pt-br" : "en");
  const content = opening[locale];

  return (
    <section className={styles.hero} aria-labelledby="opening-name">
      <HeroSequence name={dict.hero.name} title={content.title} cue={content.cue} />

      <Container>
        <section
          id="intro"
          className={styles.story}
          data-testid="hero-narrative"
          aria-labelledby="intro-title"
        >
          <div className={styles.storyCopy}>
            <p>{content.work}</p>
            <p>{content.leadership}</p>
          </div>
          <div className={styles.storyEnd}>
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
