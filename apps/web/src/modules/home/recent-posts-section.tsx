import type { BlogPostDocument, Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import type { Dictionary } from "@/modules/i18n";

export interface RecentPostsSectionProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly posts: readonly BlogPostDocument[];
}

export function RecentPostsSection({ locale, dict, posts }: RecentPostsSectionProps) {
  const recentPosts = posts.slice(0, 3);
  if (recentPosts.length === 0) {
    return null;
  }

  return (
    <section
      id="recent-posts"
      data-testid="recent-posts-section"
      className="border-t border-line-subtle py-14 sm:py-16"
    >
      <Container>
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6">
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
              {dict.home.recentPostsIndex}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
              {dict.home.recentPostsTitle}
            </h2>
          </div>
          <Link
            href={`/${locale}/blog`}
            className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.home.viewAllPostsLabel}
          </Link>
        </div>

        <div className="divide-y divide-line-subtle border-t border-b border-line-subtle">
          {recentPosts.map((post) => {
            const { frontmatter, readingTimeMinutes } = post;
            const href = `/${locale}/blog/${frontmatter.slug}`;

            return (
              <article
                key={frontmatter.slug}
                className="grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-xs text-ink-tertiary md:col-span-3">
                  <time dateTime={frontmatter.publishedAt}>{frontmatter.publishedAt}</time>
                  <span>·</span>
                  <span>
                    {readingTimeMinutes} {dict.blogPage.minReadSuffix}
                  </span>
                </div>

                <div className="space-y-2 md:col-span-7">
                  <h3 className="text-lg font-semibold tracking-tight text-ink-primary sm:text-xl">
                    <Link
                      href={href}
                      className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {frontmatter.title}
                    </Link>
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {frontmatter.summary}
                  </p>
                  <p className="font-mono text-xs text-ink-tertiary">
                    {frontmatter.tags.join(" · ")}
                  </p>
                </div>

                <div className="md:col-span-2 md:text-right">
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
      </Container>
    </section>
  );
}
