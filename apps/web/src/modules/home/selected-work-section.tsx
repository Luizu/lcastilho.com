import type { CaseStudyDocument, Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { CaseFilterGrid } from "@/modules/cases/case-filter-grid";
import type { Dictionary } from "@/modules/i18n";

export interface SelectedWorkSectionProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly cases: readonly CaseStudyDocument[];
}

export function SelectedWorkSection({ locale, dict, cases }: SelectedWorkSectionProps) {
  return (
    <section id="cases" className="scroll-mt-24 border-t border-line-faint py-20 sm:py-24">
      <Container className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.home.selectedWorkIndex}
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-[36px]">
              {dict.home.selectedWorkTitle}
            </h2>
            <p className="max-w-[56ch] text-base text-ink-secondary">
              {dict.home.selectedWorkSubtitle}
            </p>
          </div>
          <Link
            href={`/${locale}/cases`}
            className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.home.viewAllCasesLabel}
          </Link>
        </div>

        <CaseFilterGrid locale={locale} dict={dict} cases={cases} />
      </Container>
    </section>
  );
}
