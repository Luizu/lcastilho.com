import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";

export interface HomeHeroProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function HomeHero({ locale, dict }: HomeHeroProps) {
  const primaryResumeHref = getResumePdfPath(locale);
  const alternateResumeHref = getResumePdfPath(locale === "en" ? "pt-br" : "en");

  return (
    <section className="relative overflow-hidden pt-16 pb-16 sm:pt-20 sm:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -right-28 h-[720px] w-[720px]"
        style={{
          background: "radial-gradient(circle, var(--color-accent-muted) 0%, transparent 64%)",
          opacity: 0.45,
        }}
      />

      <Container className="relative">
        <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-line-faint bg-surface px-3.5 py-1.5 font-mono text-xs text-ink-secondary">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-status-ok shadow-[0_0_0_4px_var(--color-status-success-bg)]"
          />
          <span>{dict.hero.availability}</span>
        </div>

        <h1 className="mb-4 text-[clamp(3rem,6.6vw,5.25rem)] leading-[0.98] font-bold tracking-[-0.04em] text-ink-primary">
          {dict.hero.name}
          <span className="text-accent">.</span>
        </h1>

        <p className="mb-5 max-w-[34ch] text-[clamp(1.25rem,2.4vw,1.8rem)] leading-[1.28] font-medium tracking-[-0.02em] text-ink-secondary">
          <strong className="font-semibold text-ink-primary">{dict.hero.roleHighlight}</strong> —{" "}
          {dict.hero.roleContinuation}
        </p>

        <p className="mb-8 max-w-[62ch] text-base leading-[1.68] text-ink-secondary sm:text-[17px]">
          {dict.hero.bio}
        </p>

        <div className="mb-5 flex flex-wrap items-center gap-3">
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
          <AssistantTriggerButton
            label={`>_ ${dict.hero.ctaAskAi}`}
            testId="hero-console-trigger"
            className="inline-flex h-[46px] items-center gap-2 rounded-[6px] border border-line-subtle bg-surface px-4 font-mono text-[13px] font-medium text-ink-primary transition-all duration-150 hover:-translate-y-px hover:border-accent-ring hover:bg-elevated hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          />
          <Link
            href={`/${locale}/contact`}
            className="inline-flex h-[46px] items-center rounded-[6px] px-3.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-subtle hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            {dict.hero.ctaContact}
          </Link>
        </div>

        <div className="mb-14 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-ink-tertiary">
          <span>{dict.hero.locationLine}</span>
          <span aria-hidden="true">·</span>
          <a
            href={alternateResumeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-accent"
          >
            {dict.hero.alternateResumeLabel}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/Luizu"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-accent"
          >
            GitHub ↗
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://linkedin.com/in/luiz-castilho"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-accent"
          >
            LinkedIn ↗
          </a>
        </div>

        <div
          data-testid="hero-kpi-band"
          className="grid grid-cols-2 gap-7 border-t border-line-faint pt-8 lg:grid-cols-4"
        >
          {dict.hero.kpis.map((kpi) => (
            <div key={kpi.label} className="space-y-1.5">
              <p
                className={`font-mono text-2xl leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[32px] ${
                  kpi.accent ? "text-accent" : "text-ink-primary"
                }`}
              >
                {kpi.value}
              </p>
              <p className="text-[13px] leading-snug text-ink-tertiary">{kpi.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
