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
    <div className="py-14 sm:py-20">
      <Container>
        <header className="flex flex-col gap-5 pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.blogPage.indexLabel}
            </p>
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-ink-primary sm:text-5xl">
              {dict.blogPage.title}
            </h1>
            <p className="max-w-[60ch] text-base leading-relaxed text-ink-secondary sm:text-lg">
              {dict.blogPage.subtitle}
            </p>
          </div>
          <a
            href={`/${locale}/rss.xml`}
            className="w-fit shrink-0 rounded-full border border-line-subtle bg-surface px-3.5 py-1.5 font-mono text-xs font-medium text-ink-secondary transition-colors hover:border-accent-ring hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            RSS ↗
          </a>
        </header>

        <nav
          aria-label={dict.blogPage.tagFiltersAriaLabel}
          data-testid="blog-tag-filters"
          className="flex flex-wrap items-center gap-2 border-t border-line-faint py-5"
        >
          <Link
            href={`/${locale}/blog`}
            aria-current={!normalizedActiveTag ? "page" : undefined}
            className={`inline-flex items-center rounded-full border px-3.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              !normalizedActiveTag
                ? "border-accent-ring bg-accent-tint font-medium text-accent"
                : "border-line-subtle bg-surface text-ink-secondary hover:border-line-strong hover:text-ink-primary"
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
                className={`inline-flex items-center rounded-full border px-3.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? "border-accent-ring bg-accent-tint font-medium text-accent"
                    : "border-line-subtle bg-surface text-ink-secondary hover:border-line-strong hover:text-ink-primary"
                }`}
              >
                {tag}
              </Link>
            );
          })}
        </nav>

        {posts.length === 0 ? (
          <div className="border-t border-b border-line-faint py-12">
            <p className="text-sm text-ink-secondary">{dict.blogPage.emptyTagState}</p>
          </div>
        ) : (
          <div className="border-t border-line-faint">
            {posts.map((post) => {
              const { frontmatter, readingTimeMinutes } = post;
              const href = `/${locale}/blog/${frontmatter.slug}`;

              return (
                <article
                  key={frontmatter.slug}
                  className="grid grid-cols-1 gap-4 rounded-[6px] border-b border-line-faint py-8 transition-colors duration-150 hover:bg-subtle md:grid-cols-[175px_minmax(0,1fr)_auto] md:items-baseline md:gap-8 md:px-4 motion-reduce:transition-none"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-mono text-xs text-ink-tertiary tabular-nums md:flex-col md:gap-1">
                    <time dateTime={frontmatter.publishedAt}>{frontmatter.publishedAt}</time>
                    <span className="md:hidden" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {readingTimeMinutes} {dict.blogPage.minReadSuffix}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <h2 className="text-xl font-semibold tracking-[-0.02em] text-ink-primary sm:text-2xl">
                      <Link
                        href={href}
                        className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {frontmatter.title}
                      </Link>
                    </h2>

                    <p className="max-w-[66ch] text-[15px] leading-relaxed text-ink-secondary">
                      {frontmatter.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {frontmatter.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-line-faint bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink-tertiary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="md:text-right">
                    <Link
                      href={href}
                      className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
                    >
                      {dict.home.readPostLabel}
                    </Link>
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
