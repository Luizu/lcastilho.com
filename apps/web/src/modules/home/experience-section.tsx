import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { CareerGitTimeline } from "@/modules/career/career-git-timeline";
import { getExperienceTimeline } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";

export interface ExperienceSectionProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function ExperienceSection({ locale, dict }: ExperienceSectionProps) {
  const timeline = getExperienceTimeline(locale);

  return (
    <section className="border-t border-line-faint py-20 sm:py-24">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.home.experienceIndex}
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-[36px]">
              {dict.home.experienceTitle}
            </h2>
            <p className="font-mono text-xs text-ink-tertiary">{dict.home.gitLogCommand}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/resume/Luiz_Castilho_CV_PTBR.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-[6px] border border-line-subtle bg-surface px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-line-strong hover:bg-elevated"
            >
              {dict.home.resumePtLabel}
            </a>
            <a
              href="/resume/Luiz_Castilho_Resume_EN.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-[6px] border border-line-subtle bg-surface px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-line-strong hover:bg-elevated"
            >
              {dict.home.resumeEnLabel}
            </a>
          </div>
        </div>

        <CareerGitTimeline entries={timeline} variant="compact" />

        <div className="pt-2">
          <Link
            href={`/${locale}/about`}
            className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
          >
            {dict.home.fullAboutLink}
          </Link>
        </div>
      </Container>
    </section>
  );
}
