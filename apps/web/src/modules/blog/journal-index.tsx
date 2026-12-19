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
        {contention ? (
          <g stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
            <path
              opacity=".21"
              d="M24 35h452v203H24zm0 51h452m-452 50h452m-452 50h452M80 35v203m56-203v203m56-203v203m56-203v203m56-203v203m56-203v203m56-203v203"
            />
            <g data-cover-motion="receipt">
              <path
                d="M46 70h105v118l-13-10-13 10-13-10-13 10-13-10-13 10-13-10-14 10z"
                fill="var(--cover-ground)"
              />
              <path d="M63 100h67m-67 14h51m-51 23h67m-67 13h40" />
              <path
                d="M163 86h82v93l-10-9-10 9-10-9-10 9-10-9-10 9-12-9-10 9z"
                fill="var(--cover-ground)"
              />
              <path d="M175 110h58m-58 14h44m-44 14h49" />
            </g>
            <path
              data-cover-motion="trace"
              d="M145 120h121l19 20h111M239 154h31l15-14"
              strokeDasharray="3 5"
            />
            <g data-cover-motion="seal">
              <circle cx="388" cy="137" r="54" fill="var(--cover-ground)" />
              <circle cx="388" cy="137" r="43" strokeDasharray="1 4" />
              <path d="M371 136v-9a17 17 0 0 1 34 0v9m-38 0h42v24h-42zm21 7v8" />
            </g>
          </g>
        ) : (
          <g stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path
              opacity=".22"
              d="M37 222h426M57 204h389M97 187h308m-285 46 210-92m-147 92 210-92m-325 92 210-92"
            />
            <g data-cover-motion="layer-low">
              <path d="m58 170 197-88 185 57-195 90z" fill="#ddc5a8" />
              <path d="m58 170 187 59 195-90m-195 90v12L58 183z" fill="#d3b79a" />
              <path d="m101 174 61 20 65-29-61-19z" strokeDasharray="3 4" />
            </g>
            <g data-cover-motion="layer-mid">
              <path d="m89 121 164-74 155 47-163 75z" fill="#e9d6bc" />
              <path opacity=".7" d="m135 124 54 16 64-29-54-16zm118-13 54 16 60-28-53-16z" />
            </g>
            <g data-cover-motion="layer-top">
              <path d="m115 74 138-62 127 39-137 63z" fill="var(--cover-ground)" />
              <path d="m146 75 34 10 48-22-34-10zm66 9 34 10 43-19-34-10zm47-48 59 17m-78-7 43 13" />
            </g>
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
            {!lead && (
              <div className={styles.thumb}>
                <JournalArtwork slug={meta.slug} />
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
