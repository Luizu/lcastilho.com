"use client";

import type { CaseStudyDocument, Locale } from "@portfolio/content/client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MetricReveal } from "@/modules/career/metric-reveal";
import type { Dictionary } from "@/modules/i18n";
import styles from "./case-editorial.module.css";
import { CASE_DOMAIN_FILTERS, type CaseDomainFilter, filterCasesByDomain } from "./case-filter";
import { logisticsOutcomes } from "./case-outcomes";

export interface CaseFilterGridProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly cases: readonly CaseStudyDocument[];
}

function getFilterLabel(filter: CaseDomainFilter, dict: Dictionary, total: number): string {
  switch (filter) {
    case "all":
      return `${dict.home.filterAll} (${total})`;
    case "commerce":
      return dict.home.filterCommerce;
    case "payments":
      return dict.home.filterPayments;
    case "ai":
      return dict.home.filterAi;
    case "cdc":
      return dict.home.filterCdc;
    default: {
      const exhaustive: never = filter;
      throw new Error(`Unhandled CaseDomainFilter: ${String(exhaustive)}`);
    }
  }
}

export function CaseFilterGrid({ locale, dict, cases }: CaseFilterGridProps) {
  const [activeFilter, setActiveFilter] = useState<CaseDomainFilter>("all");

  const visibleCases = useMemo(
    () => filterCasesByDomain(cases, activeFilter),
    [cases, activeFilter],
  );

  return (
    <div className="space-y-8">
      <fieldset
        aria-label={dict.home.filterAriaLabel}
        data-testid="case-domain-filters"
        className="flex flex-wrap gap-2 border-0 p-0"
      >
        {CASE_DOMAIN_FILTERS.map((filter) => {
          const isSelected = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveFilter(filter)}
              className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${
                isSelected
                  ? "border-accent-ring bg-accent-tint font-medium text-accent"
                  : "border-line-subtle bg-surface text-ink-secondary hover:border-line-strong hover:text-ink-primary"
              }`}
            >
              {getFilterLabel(filter, dict, cases.length)}
            </button>
          );
        })}
      </fieldset>

      <div className={styles.directory} data-testid="case-editorial-index">
        {visibleCases.map(({ frontmatter }, position) => {
          const href = `/${locale}/cases/${frontmatter.slug}`;
          const local = frontmatter.index === "01" ? logisticsOutcomes(locale) : null;
          const metrics = local?.metrics ?? frontmatter.metrics.slice(0, 2);
          if (position === 0)
            return (
              <article key={frontmatter.slug} className={styles.lead} data-testid="case-lead">
                <div>
                  <span className="font-mono text-xs text-accent">
                    CASE {frontmatter.index} / {frontmatter.company}
                  </span>
                  <h3>
                    <Link href={href}>{frontmatter.title}</Link>
                  </h3>
                  <p>{local?.summary ?? frontmatter.summary}</p>
                </div>
                <div className={styles.score}>
                  <span className={styles.scoreMeta}>
                    {locale === "en" ? "At a glance" : "Em números"}
                  </span>
                  <dl>
                    {metrics.slice(0, 2).map((item) => (
                      <div key={item.label}>
                        <dt className={styles.scoreValue}>
                          <MetricReveal value={item.value} locale={locale} />
                        </dt>
                        <dd>{item.label}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            );
          return (
            <article key={frontmatter.slug} className={styles.entry}>
              <span aria-hidden="true" className={styles.entryNum}>
                {frontmatter.index}
              </span>
              <div>
                <h3>
                  <Link href={href}>{frontmatter.title}</Link>
                </h3>
                <div className={styles.entryMeta}>
                  {frontmatter.company} · {frontmatter.period}
                </div>
              </div>
              <p className="col-start-2 md:col-auto">{metrics[0]?.label}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
