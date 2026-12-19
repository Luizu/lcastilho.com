import { isLocale, LOCALES } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { getAdjacentPosts } from "@/modules/blog/blog-helpers";
import styles from "@/modules/blog/editorial.module.css";
import { JournalArtwork } from "@/modules/blog/journal-index";
import { TableOfContents } from "@/modules/blog/table-of-contents";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import {
  findTranslatedPostHref,
  getBlogPostBySlug,
  getBlogPosts,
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

interface BlogPostDetailPageProps {
  readonly params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    getBlogPosts(locale).map((doc) => ({
      locale,
      slug: doc.frontmatter.slug,
    })),
  );
}

export async function generateMetadata({ params }: BlogPostDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const doc = getBlogPostBySlug(locale, slug);
  if (!doc) return {};

  const targetLocale = getAlternateLocale(locale);
  const translatedHref = findTranslatedPostHref(doc, targetLocale);
  const canonicalPath = `/${locale}/blog/${doc.frontmatter.slug}`;
  const currentHrefLang = toHtmlLang(locale);
  const targetHrefLang = toHtmlLang(targetLocale);

  const ogParams = new URLSearchParams({
    title: doc.frontmatter.title,
    eyebrow: "BLOG",
    meta: `${doc.frontmatter.publishedAt} · ${locale.toUpperCase()}`,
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
    modifiedTime: doc.frontmatter.updatedAt,
    ogImageUrl: `/${locale}/og?${ogParams.toString()}`,
    ogImageAlt: doc.frontmatter.title,
  });
}

export default async function BlogPostDetailPage({ params }: BlogPostDetailPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const doc = getBlogPostBySlug(locale, slug);
  if (!doc) {
    notFound();
  }

  const dict = getDictionary(locale);
  const targetLocale = getAlternateLocale(locale);
  const translatedHref = findTranslatedPostHref(doc, targetLocale);
  const allPosts = getBlogPosts(locale);
  const { previous, next } = getAdjacentPosts(allPosts, slug);
  const { frontmatter, readingTimeMinutes, headings } = doc;
  const articleJsonLd = buildTechArticleJsonLd(doc, getSiteUrl());
  const resumeHref = getResumePdfPath(locale);
  const articlePrompt =
    locale === "pt-br"
      ? `Resuma as principais decisões técnicas do artigo "${frontmatter.title}"`
      : `Summarize the key engineering decisions in "${frontmatter.title}"`;

  return (
    <article className="py-12 sm:py-16">
      <ReadingProgressBar />
      <JsonLd data={articleJsonLd} />
      <LocaleAlternateSync href={translatedHref} />
      <Container>
        <div className="mb-9 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
          <Link
            href={`/${locale}/blog`}
            className="font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.blogPage.backToBlog}
          </Link>
          {translatedHref ? (
            <LocaleSwitchLink
              href={translatedHref}
              targetLocale={targetLocale}
              className="rounded-full border border-line-subtle bg-surface px-3 py-1 text-ink-secondary transition-colors hover:border-accent-ring hover:text-accent"
            >
              {dict.blogPage.readInOtherLocale}
            </LocaleSwitchLink>
          ) : null}
        </div>

        <header className={styles.articleHead} data-testid="article-cover">
          <div className="min-w-0 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-ink-tertiary tabular-nums">
              <time dateTime={frontmatter.publishedAt}>{frontmatter.publishedAt}</time>
              <span aria-hidden="true">·</span>
              <span>
                {readingTimeMinutes} {dict.blogPage.minReadSuffix}
              </span>
              <span aria-hidden="true">·</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {frontmatter.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/${locale}/blog?tag=${encodeURIComponent(tag)}`}
                    className="inline-flex items-center rounded-full border border-line-subtle bg-surface px-2.5 py-0.5 text-[11px] text-ink-secondary transition-colors hover:border-accent-ring hover:text-accent"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            <h1 className={styles.articleTitle}>{frontmatter.title}</h1>

            <p className="max-w-[64ch] text-lg leading-relaxed text-ink-secondary sm:text-[19px]">
              {frontmatter.summary}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-line-subtle bg-surface font-mono text-xs font-semibold text-accent"
              >
                LC
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Luiz Castilho</p>
                <p className="text-xs text-ink-tertiary">{dict.blogPage.authorRole}</p>
              </div>
            </div>
          </div>
          <JournalArtwork slug={frontmatter.slug} />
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
            <TableOfContents headings={headings} title={dict.blogPage.tocTitle} />

            <div className="space-y-3 rounded-[8px] border border-line-faint bg-surface p-5">
              <p className="font-mono text-[11px] font-medium text-accent">
                {dict.blogPage.askAiTitle}
              </p>
              <p className="text-[13px] leading-relaxed text-ink-secondary">
                {dict.blogPage.askAiBody}
              </p>
              <AssistantTriggerButton
                label={dict.blogPage.askAiCta}
                testId="blog-rail-console-trigger"
                initialInput={articlePrompt}
                className="inline-flex min-h-9 w-full items-center justify-center rounded-[6px] border border-line-subtle bg-elevated px-3 py-2 text-center font-mono text-xs leading-snug text-ink-primary transition-colors hover:border-accent-ring hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              />
            </div>
          </aside>
        </div>

        <EngagementBar type="blog" slug={frontmatter.slug} copy={dict.engagement} />

        {previous || next ? (
          <nav
            aria-label={dict.blogPage.adjacentPostsAriaLabel}
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div>
              {previous ? (
                <Link
                  href={`/${locale}/blog/${previous.frontmatter.slug}`}
                  className="group flex h-full flex-col gap-1.5 rounded-[8px] border border-line-faint bg-surface p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                >
                  <p className="font-mono text-xs text-ink-tertiary">
                    {dict.blogPage.previousPostLabel}
                  </p>
                  <p className="text-base font-semibold tracking-tight text-ink-primary transition-colors group-hover:text-accent">
                    {previous.frontmatter.title}
                  </p>
                </Link>
              ) : null}
            </div>

            <div className="sm:text-right">
              {next ? (
                <Link
                  href={`/${locale}/blog/${next.frontmatter.slug}`}
                  className="group flex h-full flex-col gap-1.5 rounded-[8px] border border-line-faint bg-surface p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                >
                  <p className="font-mono text-xs text-ink-tertiary">
                    {dict.blogPage.nextPostLabel}
                  </p>
                  <p className="text-base font-semibold tracking-tight text-ink-primary transition-colors group-hover:text-accent">
                    {next.frontmatter.title}
                  </p>
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}

        <section
          data-testid="author-conversion-strip"
          className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-[8px] border border-line-subtle bg-surface p-7"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink-primary">
              {dict.blogPage.authorBioHeading}
            </h2>
            <p className="max-w-[54ch] text-sm text-ink-secondary">{dict.blogPage.authorBioBody}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-[6px] border border-line-subtle bg-canvas px-4 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-line-strong hover:bg-elevated"
            >
              {dict.hero.ctaResume}
            </a>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex h-10 items-center rounded-[6px] bg-accent px-4 text-xs font-semibold text-ink-inverse transition-colors hover:bg-accent-strong"
            >
              {dict.blogPage.hireContactCta}
            </Link>
          </div>
        </section>
      </Container>
    </article>
  );
}
