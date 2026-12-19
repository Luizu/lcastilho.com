import type { BlogPostDocument, Locale } from "@portfolio/content";
import Link from "next/link";
import type { Dictionary } from "@/modules/i18n";
import styles from "./editorial.module.css";

export function JournalIndex({
  posts,
  locale,
  dict,
  home = false,
}: {
  readonly posts: readonly BlogPostDocument[];
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly home?: boolean;
}) {
  return (
    <div className={styles.archive} data-testid="journal-index">
      {posts.map(({ frontmatter: meta, readingTimeMinutes }, index) => {
        const lead = index === 0;
        const Title = home ? "h3" : "h2";
        return (
          <article
            className={`${styles.row} ${lead ? styles.feature : ""}`}
            key={meta.slug}
            data-testid={lead ? "journal-lead" : "journal-entry"}
          >
            <div className={styles.number} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </div>
            <div className="min-w-0">
              <p className={styles.meta}>
                <time dateTime={meta.publishedAt}>{meta.publishedAt}</time> · {readingTimeMinutes}{" "}
                {dict.blogPage.minReadSuffix}
              </p>
              <Title className={lead ? styles.leadTitle : styles.rowTitle}>
                <Link href={`/${locale}/blog/${meta.slug}`}>{meta.title}</Link>
              </Title>
              <p className={styles.summary}>{meta.summary}</p>
              <p className={styles.tags}>{meta.tags.join(" / ")}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
