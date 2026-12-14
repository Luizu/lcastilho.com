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
      className="border-t border-line-faint py-20 sm:py-24"
    >
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.home.recentPostsIndex}
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-[36px]">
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

        <div className="border-t border-line-faint">
          {recentPosts.map((post) => {
            const { frontmatter, readingTimeMinutes } = post;
            const href = `/${locale}/blog/${frontmatter.slug}`;

            return (
              <article
                key={frontmatter.slug}
                className="grid grid-cols-1 gap-3 rounded-[6px] border-b border-line-faint py-7 transition-colors duration-150 hover:bg-subtle md:grid-cols-[170px_minmax(0,1fr)_auto] md:items-baseline md:gap-7 md:px-4 motion-reduce:transition-none"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-mono text-xs text-ink-tertiary tabular-nums">
                  <time dateTime={frontmatter.publishedAt}>{frontmatter.publishedAt}</time>
                  <span aria-hidden="true">·</span>
                  <span>
                    {readingTimeMinutes} {dict.blogPage.minReadSuffix}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-ink-primary sm:text-xl">
                    <Link
                      href={href}
                      className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {frontmatter.title}
                    </Link>
                  </h3>
                  <p className="max-w-[64ch] text-sm leading-relaxed text-ink-secondary">
                    {frontmatter.summary}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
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
      </Container>
    </section>
  );
}
