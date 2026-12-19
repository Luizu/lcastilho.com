import { isLocale, LOCALES } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { TableOfContents } from "@/modules/blog/table-of-contents";
import { MetricReveal } from "@/modules/career/metric-reveal";
import styles from "@/modules/cases/case-editorial.module.css";
import { logisticsOutcomes } from "@/modules/cases/case-outcomes";
import {
  findTranslatedCaseHref,
  getCaseBySlug,
  getCaseStudies,
} from "@/modules/content/repository";
import { getAlternateLocale, getDictionary, toHtmlLang } from "@/modules/i18n";
import { LocaleAlternateSync } from "@/modules/i18n/locale-alternate-context";
import { LocaleSwitchLink } from "@/modules/i18n/locale-switch-link";
import { MdxRenderer } from "@/modules/mdx/mdx-renderer";
import { ReadingProgressBar } from "@/modules/mdx/reading-progress";
import { EngagementBar } from "@/modules/metrics/engagement-bar";
import { buildTechArticleJsonLd } from "@/modules/seo/json-ld";
import { JsonLd } from "@/modules/seo/json-ld-script";
import { buildPageMetadata } from "@/modules/seo/metadata";
import { getSiteUrl } from "@/modules/seo/site-url";

interface CaseDetailPageProps {
  readonly params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    getCaseStudies(locale).map((doc) => ({
      locale,
      slug: doc.frontmatter.slug,
    })),
  );
}

export async function generateMetadata({ params }: CaseDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const doc = getCaseBySlug(locale, slug);
  if (!doc) return {};

  const targetLocale = getAlternateLocale(locale);
  const translatedHref = findTranslatedCaseHref(doc, targetLocale);
  const canonicalPath = `/${locale}/cases/${doc.frontmatter.slug}`;
  const currentHrefLang = toHtmlLang(locale);
  const targetHrefLang = toHtmlLang(targetLocale);

  const ogParams = new URLSearchParams({
    title: doc.frontmatter.title,
    eyebrow: `CASE ${doc.frontmatter.index}`,
    meta: `${doc.frontmatter.company} · ${locale.toUpperCase()}`,
  });

  return buildPageMetadata({
    locale,
    title: `${doc.frontmatter.title} — Luiz Castilho`,
    description: doc.frontmatter.summary,
    canonicalPath,
    languages: {
      [currentHrefLang]: canonicalPath,
      ...(translatedHref ? { [targetHrefLang]: translatedHref } : {}),
    },
    type: "article",
    publishedTime: doc.frontmatter.publishedAt,
    ogImageUrl: `/${locale}/og?${ogParams.toString()}`,
    ogImageAlt: doc.frontmatter.title,
  });
}

export default async function CaseDetailPage({ params }: CaseDetailPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const doc = getCaseBySlug(locale, slug);
  if (!doc) {
    notFound();
  }

  const dict = getDictionary(locale);
  const targetLocale = getAlternateLocale(locale);
  const translatedHref = findTranslatedCaseHref(doc, targetLocale);
  const { frontmatter, headings } = doc;
  const outcome = frontmatter.index === "01" ? logisticsOutcomes(locale) : null;
  const related = getCaseStudies(locale)
    .filter((item) => item.frontmatter.slug !== slug)
    .slice(0, 2);
  const articleJsonLd = buildTechArticleJsonLd(doc, getSiteUrl());
  const casePrompt =
    locale === "pt-br"
      ? `Explique os principais trade-offs arquiteturais do case ${frontmatter.title}`
      : `Explain the key architectural trade-offs in ${frontmatter.title}`;

  return (
    <article className="py-12 sm:py-16">
      <ReadingProgressBar />
      <JsonLd data={articleJsonLd} />
      <LocaleAlternateSync href={translatedHref} />
      <Container>
        <div className="mb-9 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
          <Link
            href={`/${locale}/cases`}
            className="font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.casesPage.backToCases}
          </Link>
          {translatedHref ? (
            <LocaleSwitchLink
              href={translatedHref}
              targetLocale={targetLocale}
              className="rounded-full border border-line-subtle bg-surface px-3 py-1 text-ink-secondary transition-colors hover:border-accent-ring hover:text-accent"
            >
              {dict.casesPage.readInOtherLocale}
            </LocaleSwitchLink>
          ) : null}
        </div>

        <header className={styles.mast} data-testid="case-mast">
          <div className="space-y-5">
            <p className="font-mono text-xs uppercase tracking-wide text-accent">
              CASE {frontmatter.index} · {frontmatter.company}
            </p>
            <h1 className={styles.title}>{frontmatter.title}</h1>
            <p className="max-w-[57ch] text-lg leading-relaxed text-ink-secondary">
              {outcome?.summary ?? frontmatter.summary}
            </p>
            <p className={styles.caseMeta}>
              <strong>{frontmatter.role}</strong> · {frontmatter.period}
            </p>
          </div>
          <section
            className={styles.score}
            aria-label={outcome?.heading ?? dict.casesPage.statusProduction}
          >
            <h2 className={styles.scoreMeta}>
              {outcome?.heading ?? (locale === "en" ? "Results" : "Resultados")}
            </h2>
            <dl>
              {(outcome?.metrics ?? frontmatter.metrics).map((metric) => (
                <div key={metric.label}>
                  <dt className={styles.scoreValue}>
                    <MetricReveal value={metric.value} locale={locale} />
                  </dt>
                  <dd>{metric.label}</dd>
                </div>
              ))}
            </dl>
          </section>
        </header>

        <div className={styles.reading}>
          <div className={styles.readingBody}>
            <MdxRenderer
              source={doc.body}
              copyLabel={dict.codeBlock.copyLabel}
              copiedLabel={dict.codeBlock.copiedLabel}
            />
          </div>

          <aside className={styles.readingRail}>
            {headings.length > 0 ? (
              <TableOfContents
                headings={headings}
                title={locale === "en" ? "In this case" : "Neste case"}
              />
            ) : null}

            <div className="space-y-3 border-t border-line-subtle pt-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                {dict.casesPage.stackLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {frontmatter.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-line-subtle bg-canvas px-2.5 py-0.5 font-mono text-[11px] text-ink-secondary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <AssistantTriggerButton
                label={dict.casesPage.askAiCaseCta}
                testId="case-rail-console-trigger"
                initialInput={casePrompt}
                className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-[6px] border border-line-subtle bg-elevated px-3 font-mono text-xs text-ink-primary transition-colors hover:border-accent-ring hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              />
            </div>
          </aside>
        </div>

        <nav
          className={styles.related}
          aria-label={locale === "en" ? "More case studies" : "Mais cases"}
        >
          <h2 className="font-mono text-xs uppercase tracking-wider text-accent">
            {locale === "en" ? "More case studies" : "Mais cases"}
          </h2>
          {related.map((item) => (
            <Link
              className="block border-b border-line-subtle py-3 text-ink-primary hover:text-accent"
              key={item.frontmatter.slug}
              href={`/${locale}/cases/${item.frontmatter.slug}`}
            >
              {item.frontmatter.title}
            </Link>
          ))}
        </nav>
        <EngagementBar type="case" slug={frontmatter.slug} copy={dict.engagement} />
      </Container>
    </article>
  );
}
