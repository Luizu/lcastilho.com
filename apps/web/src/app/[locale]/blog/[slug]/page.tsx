import { isLocale, LOCALES } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdjacentPosts } from "@/modules/blog/blog-helpers";
import { TableOfContents } from "@/modules/blog/table-of-contents";
import {
  findTranslatedPostHref,
  getBlogPostBySlug,
  getBlogPosts,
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

  return (
    <article className="py-12 sm:py-16">
      <JsonLd data={articleJsonLd} />
      <LocaleAlternateSync href={translatedHref} />
      <Container>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/${locale}/blog`}
            className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.blogPage.backToBlog}
          </Link>
          {translatedHref ? (
            <LocaleSwitchLink
              href={translatedHref}
              targetLocale={targetLocale}
              className="font-mono text-xs text-ink-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent"
            >
              {dict.blogPage.readInOtherLocale}
            </LocaleSwitchLink>
          ) : null}
        </div>

        <header className="space-y-5 border-b border-line-subtle pb-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-tertiary">
            <time dateTime={frontmatter.publishedAt}>{frontmatter.publishedAt}</time>
            <span>·</span>
            <span>
              {readingTimeMinutes} {dict.blogPage.minReadSuffix}
            </span>
          </div>

          <h1 className="max-w-4xl text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
            {frontmatter.title}
          </h1>

          <p className="max-w-[68ch] text-lg leading-relaxed text-ink-secondary">
            {frontmatter.summary}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {frontmatter.tags.map((tag) => (
              <Link
                key={tag}
                href={`/${locale}/blog?tag=${encodeURIComponent(tag)}`}
                className="inline-flex items-center rounded-[2px] border border-line-subtle px-2 py-0.5 font-mono text-xs text-ink-tertiary transition-colors hover:border-accent hover:text-accent"
              >
                {tag}
              </Link>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-12 pt-10 lg:grid-cols-[minmax(0,68ch)_14rem] lg:justify-between">
          <div className="min-w-0">
            <MdxRenderer
              source={doc.body}
              copyLabel={dict.codeBlock.copyLabel}
              copiedLabel={dict.codeBlock.copiedLabel}
            />
          </div>
          <TableOfContents headings={headings} title={dict.blogPage.tocTitle} />
        </div>

        <EngagementBar type="blog" slug={frontmatter.slug} copy={dict.engagement} />

        {previous || next ? (
          <nav
            aria-label={dict.blogPage.adjacentPostsAriaLabel}
            className="mt-14 grid grid-cols-1 gap-6 border-t border-line-subtle pt-8 sm:grid-cols-2"
          >
            <div>
              {previous ? (
                <Link
                  href={`/${locale}/blog/${previous.frontmatter.slug}`}
                  className="group block space-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
                  className="group block space-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
      </Container>
    </article>
  );
}
