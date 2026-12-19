import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { MetricReveal } from "@/modules/career/metric-reveal";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";

import { DispatchExhibit } from "./dispatch-exhibit";
import styles from "./home-hero.module.css";

export interface HomeHeroProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function HomeHero({ locale, dict }: HomeHeroProps) {
  const primaryResumeHref = getResumePdfPath(locale);
  const alternateResumeHref = getResumePdfPath(locale === "en" ? "pt-br" : "en");

  return (
    <section className={styles.hero}>
      <Container>
        <div className={styles.canvas}>
          <div className={styles.identity}>
            <h1 className={styles.name}>
              {dict.hero.name}
              <span className="text-accent">.</span>
            </h1>

            <p className={styles.role}>{dict.hero.role}</p>
            <p className={styles.intro}>{dict.hero.bio}</p>

            <div className={styles.actions}>
              <a
                href="#cases"
                className="inline-flex h-[46px] items-center rounded-[6px] bg-accent px-5 text-sm font-semibold text-ink-inverse transition-all duration-150 hover:-translate-y-px hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {dict.hero.ctaCases}
              </a>
              <a
                href={primaryResumeHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-resume-cta"
                className="inline-flex h-[46px] items-center rounded-[6px] border border-line-subtle bg-surface px-4 text-sm font-medium text-ink-primary transition-all duration-150 hover:-translate-y-px hover:border-line-strong hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {dict.hero.ctaResume}
              </a>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex h-[46px] items-center rounded-[6px] px-3.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-subtle hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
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
                className="transition-colors hover:text-accent"
              >
                {dict.hero.alternateResumeLabel}
              </a>
              <a
                href="https://github.com/Luizu"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-accent"
              >
                GitHub ↗
              </a>
              <a
                href="https://linkedin.com/in/luiz-castilho"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-accent"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
          <DispatchExhibit locale={locale} />
        </div>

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
