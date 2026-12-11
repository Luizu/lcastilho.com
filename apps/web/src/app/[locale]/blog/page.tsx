import { isLocale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collectUniqueTags, filterPostsByTag } from "@/modules/blog/blog-helpers";
import { getBlogPosts } from "@/modules/content/repository";
import { getDictionary } from "@/modules/i18n";
import { buildPageMetadata } from "@/modules/seo/metadata";

interface BlogIndexPageProps {
  readonly params: Promise<{ locale: string }>;
  readonly searchParams: Promise<{ tag?: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: BlogIndexPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: `${dict.blogPage.title} — Luiz Castilho`,
    description: dict.blogPage.subtitle,
    canonicalPath: `/${locale}/blog`,
    languages: {
      en: "/en/blog",
      "pt-BR": "/pt-br/blog",
    },
  });
}

export default async function BlogIndexPage({ params, searchParams }: BlogIndexPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const rawTag = resolvedSearchParams.tag;
  const activeTag =
    typeof rawTag === "string" ? rawTag : Array.isArray(rawTag) ? rawTag[0] : undefined;

  const dict = getDictionary(locale);
  const allPosts = getBlogPosts(locale);
  const tags = collectUniqueTags(allPosts);
  const posts = filterPostsByTag(allPosts, activeTag);
  const normalizedActiveTag = activeTag?.trim().toLowerCase();

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <header className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
              {dict.blogPage.indexLabel}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
              {dict.blogPage.title}
            </h1>
            <p className="text-base leading-relaxed text-ink-secondary">{dict.blogPage.subtitle}</p>
          </div>
          <a
            href={`/${locale}/rss.xml`}
            className="w-fit shrink-0 rounded-[2px] border border-line-subtle px-2.5 py-1 font-mono text-xs font-medium text-ink-secondary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            RSS ↗
          </a>
        </header>

        <nav
          aria-label={dict.blogPage.tagFiltersAriaLabel}
          data-testid="blog-tag-filters"
          className="flex flex-wrap items-center gap-2 border-t border-line-subtle py-4"
        >
          <Link
            href={`/${locale}/blog`}
            aria-current={!normalizedActiveTag ? "page" : undefined}
            className={`inline-flex items-center rounded-[2px] border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              !normalizedActiveTag
                ? "border-accent text-accent"
                : "border-line-subtle text-ink-secondary hover:border-line-strong hover:text-ink-primary"
            }`}
          >
            {dict.blogPage.allTagsLabel}
          </Link>
          {tags.map((tag) => {
            const isSelected = normalizedActiveTag === tag.toLowerCase();
            return (
              <Link
                key={tag}
                href={`/${locale}/blog?tag=${encodeURIComponent(tag)}`}
                aria-current={isSelected ? "page" : undefined}
                className={`inline-flex items-center rounded-[2px] border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? "border-accent text-accent"
                    : "border-line-subtle text-ink-secondary hover:border-line-strong hover:text-ink-primary"
                }`}
              >
                {tag}
              </Link>
            );
          })}
        </nav>

        {posts.length === 0 ? (
          <div className="border-t border-b border-line-subtle py-12">
            <p className="text-sm text-ink-secondary">{dict.blogPage.emptyTagState}</p>
          </div>
        ) : (
          <div className="divide-y divide-line-subtle border-t border-b border-line-subtle">
            {posts.map((post) => {
              const { frontmatter, readingTimeMinutes } = post;
              const href = `/${locale}/blog/${frontmatter.slug}`;

              return (
                <article
                  key={frontmatter.slug}
                  className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:gap-10"
                >
                  <div className="flex flex-col justify-between gap-2 md:col-span-3">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-xs text-ink-tertiary md:flex-col md:gap-1">
                      <time dateTime={frontmatter.publishedAt}>{frontmatter.publishedAt}</time>
                      <span className="md:hidden">·</span>
                      <span>
                        {readingTimeMinutes} {dict.blogPage.minReadSuffix}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 md:col-span-9">
                    <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
                      <Link
                        href={href}
                        className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {frontmatter.title}
                      </Link>
                    </h2>

                    <p className="max-w-[68ch] text-base leading-relaxed text-ink-secondary">
                      {frontmatter.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="font-mono text-xs text-ink-tertiary">
                        {frontmatter.tags.join(" · ")}
                      </p>
                      <Link
                        href={href}
                        className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
                      >
                        {dict.home.readPostLabel}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}
