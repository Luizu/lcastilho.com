import { isLocale, LOCALES } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  findTranslatedCaseHref,
  getCaseBySlug,
  getCaseStudies,
} from "@/modules/content/repository";
import { getAlternateLocale, getDictionary, toHtmlLang } from "@/modules/i18n";
import { LocaleAlternateSync } from "@/modules/i18n/locale-alternate-context";
import { LocaleSwitchLink } from "@/modules/i18n/locale-switch-link";
import { MdxRenderer } from "@/modules/mdx/mdx-renderer";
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
  const { frontmatter } = doc;
  const articleJsonLd = buildTechArticleJsonLd(doc, getSiteUrl());

  return (
    <article className="py-12 sm:py-16">
      <JsonLd data={articleJsonLd} />
      <LocaleAlternateSync href={translatedHref} />
      <Container>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/${locale}/cases`}
            className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.casesPage.backToCases}
          </Link>
          {translatedHref ? (
            <LocaleSwitchLink
              href={translatedHref}
              targetLocale={targetLocale}
              className="font-mono text-xs text-ink-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent"
            >
              {dict.casesPage.readInOtherLocale}
            </LocaleSwitchLink>
          ) : null}
        </div>

        <header className="space-y-6 border-b border-line-subtle pb-8">
          <div className="space-y-3">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
              CASE {frontmatter.index} · {frontmatter.company}
            </p>
            <h1 className="max-w-4xl text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
              {frontmatter.title}
            </h1>
            <p className="max-w-[68ch] text-lg leading-relaxed text-ink-secondary">
              {frontmatter.summary}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-line-subtle pt-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.casesPage.companyLabel}
              </dt>
              <dd className="mt-1 font-medium text-ink-primary">{frontmatter.company}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.casesPage.roleLabel}
              </dt>
              <dd className="mt-1 font-medium text-ink-primary">{frontmatter.role}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.casesPage.periodLabel}
              </dt>
              <dd className="mt-1 font-mono text-ink-primary">{frontmatter.period}</dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 gap-6 border-t border-line-subtle pt-6 sm:grid-cols-3">
            {frontmatter.metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-1">
                <span className="font-mono text-2xl font-semibold text-accent tabular-nums">
                  {metric.value}
                </span>
                <span className="text-xs text-ink-tertiary">{metric.label}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-line-subtle pt-4">
            <p className="font-mono text-xs text-ink-tertiary">
              <span className="mr-2 uppercase tracking-[0.08em] text-ink-secondary">
                {dict.casesPage.stackLabel}:
              </span>
              {frontmatter.stack.join(" · ")}
            </p>
          </div>
        </header>

        <div className="pt-10">
          <MdxRenderer
            source={doc.body}
            copyLabel={dict.codeBlock.copyLabel}
            copiedLabel={dict.codeBlock.copiedLabel}
          />
        </div>

        <EngagementBar type="case" slug={frontmatter.slug} copy={dict.engagement} />
      </Container>
    </article>
  );
}
