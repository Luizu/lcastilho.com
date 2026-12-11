import type { CaseStudyDocument, Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import type { Dictionary } from "@/modules/i18n";

export interface SelectedWorkSectionProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly cases: readonly CaseStudyDocument[];
}

export function SelectedWorkSection({ locale, dict, cases }: SelectedWorkSectionProps) {
  const flagshipCases = cases.filter((item) => item.frontmatter.featured);
  const otherCases = cases.filter((item) => !item.frontmatter.featured);

  return (
    <section id="cases" className="scroll-mt-20 py-10 sm:py-14">
      <Container>
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6">
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
              {dict.home.selectedWorkIndex}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
              {dict.home.selectedWorkTitle}
            </h2>
          </div>
          <Link
            href={`/${locale}/cases`}
            className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.home.viewAllCasesLabel}
          </Link>
        </div>

        <div className="divide-y divide-line-subtle border-t border-b border-line-subtle">
          {flagshipCases.map((item) => {
            const { frontmatter } = item;
            const href = `/${locale}/cases/${frontmatter.slug}`;

            return (
              <article
                key={frontmatter.slug}
                className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:gap-10"
              >
                <div className="flex flex-col justify-between gap-4 md:col-span-5">
                  <div className="space-y-2">
                    <span className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
                      {frontmatter.index}
                    </span>
                    <h3 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
                      <Link
                        href={href}
                        className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {frontmatter.title}
                      </Link>
                    </h3>
                    <p className="font-mono text-xs text-ink-tertiary">
                      {frontmatter.company} · {frontmatter.period}
                    </p>
                  </div>

                  <Link
                    href={href}
                    className="w-fit font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
                  >
                    {dict.home.readCaseLabel}
                  </Link>
                </div>

                <div className="flex flex-col gap-5 md:col-span-7">
                  <p className="text-base leading-relaxed text-ink-secondary">
                    {frontmatter.summary}
                  </p>

                  <div className="grid grid-cols-1 gap-4 border-t border-line-subtle pt-4 sm:grid-cols-3">
                    {frontmatter.metrics.slice(0, 3).map((metric) => (
                      <div key={metric.label} className="flex flex-col gap-0.5">
                        <span className="font-mono text-lg font-semibold text-accent tabular-nums sm:text-xl">
                          {metric.value}
                        </span>
                        <span className="text-xs text-ink-tertiary">{metric.label}</span>
                      </div>
                    ))}
                  </div>

                  <p className="font-mono text-xs text-ink-tertiary">
                    {frontmatter.stack.join(" · ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {otherCases.length > 0 ? (
          <div className="mt-10">
            <p className="mb-4 font-mono text-xs font-medium tracking-[0.08em] text-ink-tertiary">
              {dict.home.otherCasesLabel}
            </p>
            <div className="divide-y divide-line-subtle border-t border-b border-line-subtle">
              {otherCases.map((item) => {
                const { frontmatter } = item;
                const href = `/${locale}/cases/${frontmatter.slug}`;

                return (
                  <Link
                    key={frontmatter.slug}
                    href={href}
                    className="group grid grid-cols-1 gap-3 py-5 transition-colors hover:bg-elevated/40 md:grid-cols-12 md:items-baseline md:gap-6"
                  >
                    <div className="flex items-baseline gap-4 md:col-span-5">
                      <span className="font-mono text-xs font-medium text-accent">
                        {frontmatter.index}
                      </span>
                      <span className="text-base font-semibold tracking-tight text-ink-primary transition-colors group-hover:text-accent">
                        {frontmatter.title}
                      </span>
                    </div>
                    <p className="text-sm text-ink-secondary md:col-span-5">
                      {frontmatter.summary}
                    </p>
                    <span className="font-mono text-xs text-accent md:col-span-2 md:text-right">
                      {frontmatter.metrics[0]?.value} →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
