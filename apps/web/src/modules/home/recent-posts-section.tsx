import type { BlogPostDocument, Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { JournalIndex } from "@/modules/blog/journal-index";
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

        <JournalIndex posts={recentPosts} locale={locale} dict={dict} home />
      </Container>
    </section>
  );
}
