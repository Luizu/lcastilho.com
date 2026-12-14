import { isLocale, LOCALES } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { TableOfContents } from "@/modules/blog/table-of-contents";
import { CaseVignette } from "@/modules/cases/case-vignette";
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

        <header className="space-y-6 border-b border-line-faint pb-10">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-ink-tertiary">
              <span className="font-medium text-accent">
                CASE {frontmatter.index} · {dict.casesPage.statusProduction.toUpperCase()}
              </span>
              <span aria-hidden="true">·</span>
              <span>{frontmatter.company}</span>
              <span aria-hidden="true">·</span>
              <span>{frontmatter.period}</span>
            </div>

            <h1 className="max-w-[24ch] text-3xl font-bold tracking-[-0.035em] text-ink-primary sm:text-5xl">
              {frontmatter.title}
            </h1>

            <p className="max-w-[64ch] text-lg leading-relaxed text-ink-secondary sm:text-[19px]">
              {frontmatter.summary}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-5 border-t border-line-faint pt-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.casesPage.companyLabel}
              </dt>
              <dd className="mt-1 font-medium text-ink-primary">{frontmatter.company}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.casesPage.roleLabel}
              </dt>
              <dd className="mt-1 font-medium text-ink-primary">{frontmatter.role}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.casesPage.periodLabel}
              </dt>
              <dd className="mt-1 font-mono text-ink-primary">{frontmatter.period}</dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 gap-6 border-t border-line-faint pt-6 sm:grid-cols-3">
            {frontmatter.metrics.map((metric, idx) => (
              <div key={metric.label} className="flex flex-col gap-1">
                <span
                  className={`font-mono text-2xl font-semibold tabular-nums sm:text-3xl ${
                    idx === 0 ? "text-accent" : "text-ink-primary"
                  }`}
                >
                  {metric.value}
                </span>
                <span className="text-xs text-ink-tertiary">{metric.label}</span>
              </div>
            ))}
          </div>

          <CaseVignette doc={doc} locale={locale} variant="detail" />
        </header>

        <div className="grid grid-cols-1 items-start gap-12 pt-12 lg:grid-cols-[minmax(0,68ch)_256px] lg:justify-between">
          <div className="min-w-0">
            <MdxRenderer
              source={doc.body}
              copyLabel={dict.codeBlock.copyLabel}
              copiedLabel={dict.codeBlock.copiedLabel}
            />
          </div>

          <aside className="hidden flex-col gap-7 lg:sticky lg:top-24 lg:flex">
            {headings.length > 0 ? (
              <TableOfContents headings={headings} title={dict.blogPage.tocTitle} />
            ) : null}

            <div className="space-y-3 rounded-[8px] border border-line-faint bg-surface p-5">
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

        <EngagementBar type="case" slug={frontmatter.slug} copy={dict.engagement} />
      </Container>
    </article>
  );
}
