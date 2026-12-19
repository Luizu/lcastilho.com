import type { BlogPostDocument, Locale } from "@portfolio/content";
import Link from "next/link";
import type { Dictionary } from "@/modules/i18n";
import styles from "./editorial.module.css";

export function JournalArtwork({ slug }: { readonly slug: string }) {
  const contention = /race-conditions/.test(slug);
  return (
    <div
      aria-hidden="true"
      className={styles.cover}
      data-variant={contention ? "concurrency" : "delivery"}
      data-testid="journal-artwork"
    >
      <svg aria-hidden="true" viewBox="0 0 500 273" fill="none" focusable="false">
        <path
          stroke="currentColor"
          opacity=".23"
          d="M32 32h436v209H32zm0 52h436M32 136h436M32 188h436M88 32v209m54-209v209m54-209v209m54-209v209m54-209v209m54-209v209m54-209v209"
        />
        {contention ? (
          <g stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
            <path
              d="M48 90h103c81 0 101 74 175 74h127M48 164h103c81 0 101-74 175-74h127"
              opacity=".45"
            />
            <path d="M48 90h103c67 0 83 37 119 56h47M48 164h103c67 0 83-37 119-56h47" />
            <rect x="323" y="92" width="84" height="71" rx="5" fill="var(--cover-ground)" />
            <path d="M345 118v-10a20 20 0 0 1 40 0v10m-44 0h48v33h-48zm24 13v9" />
            <circle cx="151" cy="90" r="7" fill="currentColor" />
            <circle cx="151" cy="164" r="7" fill="currentColor" />
            <path d="M48 208h63m11 0h48m12 0h35" strokeDasharray="2 6" />
          </g>
        ) : (
          <g stroke="currentColor" strokeWidth="2.2">
            <path d="M52 137H447M122 137c40 0 36-66 84-66h61c53 0 47 66 95 66M175 137c42 0 48 64 89 64h85c48 0 53-64 98-64" />
            <path d="M109 137h325M206 71h61m-3 130h85" opacity=".35" strokeDasharray="4 9" />
            {[
              [52, 137],
              [122, 137],
              [206, 71],
              [266, 71],
              [264, 201],
              [349, 201],
              [362, 137],
              [447, 137],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x ?? 0} cy={y ?? 0} r="8" fill="var(--cover-ground)" />
            ))}
            <path d="m428 126 19 11-19 11m-120 42 19 11-19 11m-69-150 19 9-19 11" />
          </g>
        )}
      </svg>
    </div>
  );
}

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
            className={lead ? styles.lead : styles.row}
            key={meta.slug}
            data-testid={lead ? "journal-lead" : "journal-entry"}
          >
            {lead && <JournalArtwork slug={meta.slug} />}
            {!lead && (
              <div className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </div>
            )}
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
