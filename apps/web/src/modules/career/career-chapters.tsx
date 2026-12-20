import type { Locale } from "@portfolio/content";
import Link from "next/link";
import { getBlogPosts } from "@/modules/content/repository";
import { CareerArtwork } from "./career-artwork";
import styles from "./career-chapters.module.css";
import { getCareerAnchor } from "./career-identity";
import { CareerIndex } from "./career-index";
import { CareerViewport } from "./career-viewport";
import { getCareerWork } from "./career-work";
import { MetricReveal } from "./metric-reveal";
import { getExperienceTimeline } from "./timeline-data";

export function CareerExperience({
  locale,
  detailed = false,
}: {
  readonly locale: Locale;
  readonly detailed?: boolean;
}) {
  const entries = getExperienceTimeline(locale);
  const en = locale === "en";
  const articles = getBlogPosts(locale);
  return (
    <div className={styles.studio} data-testid="career-studio">
      <CareerViewport
        index={
          <div>
            <p className={styles.fixedHeading}>{en ? "Career" : "Trajetória"}</p>
            <CareerIndex entries={entries} label={en ? "Career index" : "Índice da trajetória"} />
          </div>
        }
      >
        {entries.map((entry) => {
          const project = getCareerWork(entry.id, locale);
          const related = articles.filter((article) =>
            project.relatedPosts.includes(article.frontmatter.translationKey),
          );
          return (
            <article
              id={getCareerAnchor(entry.id)}
              tabIndex={-1}
              key={entry.id}
              data-testid="experience-story"
              className={styles.story}
            >
              <header className={styles.intro}>
                <p className={styles.kicker}>
                  {entry.company} · {entry.period}
                </p>
                <h3 className={styles.headline}>{project.headline}</h3>
                <p className={styles.role}>
                  {entry.role}
                  {entry.client && ` · ${entry.client}`}
                </p>
              </header>
              <div className={styles.bento}>
                {project.work.map(({ id, title, result, description, labels }, j) => (
                  <div
                    key={id}
                    className={styles.card}
                    data-testid="experience-card"
                    data-career-card
                    data-art={id}
                    data-tone={j % 4 === 0 || j % 4 === 3 ? "paper" : "ink"}
                  >
                    <div className={styles.cardMeta}>
                      <h4 className={styles.cardTitle}>{title}</h4>
                      <span className={styles.cardIndex} aria-hidden="true">
                        {String(j + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <CareerArtwork kind={id} labels={labels} />
                    <div className={styles.cardCopy}>
                      <p
                        className={styles.metric}
                        data-compact={result.length > 13 ? "" : undefined}
                      >
                        <MetricReveal value={result} locale={locale} />
                      </p>
                      <p className={styles.desc}>{description}</p>
                    </div>
                  </div>
                ))}
              </div>
              {related.length > 0 && (
                <aside className={styles.related} data-testid="experience-reading">
                  <h4>{en ? "Related articles" : "Artigos relacionados"}</h4>
                  <ul>
                    {related.map(({ frontmatter }) => (
                      <li key={frontmatter.translationKey}>
                        <Link
                          href={`/${locale}/blog/${frontmatter.slug}`}
                          className={styles.relatedLink}
                        >
                          {frontmatter.title}{" "}
                          <span className={styles.relatedArrow} aria-hidden="true">
                            ↗
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
              {detailed && (
                <details className={styles.details}>
                  <summary>{en ? "Technologies used" : "Tecnologias usadas"}</summary>
                  <p>{entry.stack.join(" · ")}</p>
                </details>
              )}
            </article>
          );
        })}
      </CareerViewport>
    </div>
  );
}
