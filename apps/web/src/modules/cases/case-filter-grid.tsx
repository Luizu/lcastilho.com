"use client";

import type { CaseStudyDocument, Locale } from "@portfolio/content/client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Dictionary } from "@/modules/i18n";
import { CASE_DOMAIN_FILTERS, type CaseDomainFilter, filterCasesByDomain } from "./case-filter";
import { CaseVignette } from "./case-vignette";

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

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        {visibleCases.map((item) => {
          const { frontmatter } = item;
          const href = `/${locale}/cases/${frontmatter.slug}`;
          const keyMetrics = frontmatter.metrics
            .slice(0, 2)
            .map((metric) => metric.value)
            .join(" · ");

          return (
            <article
              key={frontmatter.slug}
              className="group flex flex-col overflow-hidden rounded-[8px] border border-line-faint bg-surface transition-all duration-200 hover:-translate-y-[3px] hover:border-line-strong hover:shadow-[var(--shadow-popover)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <CaseVignette doc={item} locale={locale} variant="card" />

              <div className="flex flex-1 flex-col gap-3.5 p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-ink-tertiary">
                  <span>{frontmatter.company}</span>
                  <span>{frontmatter.period}</span>
                </div>

                <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink-primary">
                  <Link
                    href={href}
                    className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {frontmatter.title}
                  </Link>
                </h3>

                <p className="flex-1 text-[15px] leading-relaxed text-ink-secondary">
                  {frontmatter.summary}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {frontmatter.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-line-faint bg-canvas px-2.5 py-0.5 font-mono text-[11.5px] text-ink-tertiary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-line-faint pt-4">
                  <span className="font-mono text-xs text-ink-tertiary tabular-nums">
                    {keyMetrics}
                  </span>
                  <Link
                    href={href}
                    className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {dict.home.readCaseLabel}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
