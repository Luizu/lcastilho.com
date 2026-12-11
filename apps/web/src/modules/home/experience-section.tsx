import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { getEducation, getExperienceTimeline } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";

export interface ExperienceSectionProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function ExperienceSection({ locale, dict }: ExperienceSectionProps) {
  const timeline = getExperienceTimeline(locale);
  const education = getEducation(locale);

  return (
    <section className="border-t border-line-subtle py-14 sm:py-16">
      <Container>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 md:col-span-4">
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
                {dict.home.experienceIndex}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
                {dict.home.experienceTitle}
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {dict.home.experienceIntro}
              </p>
            </div>

            <div className="space-y-3 border-t border-line-subtle pt-5">
              <div className="text-xs">
                <p className="font-semibold text-ink-primary">{education.institution}</p>
                <p className="text-ink-secondary">
                  {education.degree} · {education.period}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-1 font-mono text-xs">
                <Link
                  href={`/${locale}/about`}
                  className="w-fit font-medium text-accent transition-colors hover:text-accent-strong"
                >
                  {dict.home.fullAboutLink}
                </Link>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href="/resume/Luiz_Castilho_Resume_EN.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent"
                  >
                    {dict.home.resumeEnLabel}
                  </a>
                  <a
                    href="/resume/Luiz_Castilho_CV_PTBR.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent"
                  >
                    {dict.home.resumePtLabel}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="divide-y divide-line-subtle border-t border-b border-line-subtle md:col-span-8">
            {timeline.map((entry) => (
              <div
                key={`${entry.company}-${entry.period}`}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <div className="sm:col-span-5">
                  <h3 className="text-base font-semibold tracking-tight text-ink-primary">
                    {entry.company}
                    {entry.client ? (
                      <span className="font-normal text-ink-tertiary"> · {entry.client}</span>
                    ) : null}
                  </h3>
                  <p className="font-mono text-xs text-ink-tertiary">{entry.period}</p>
                </div>
                <div className="space-y-1 sm:col-span-7">
                  <p className="text-sm font-medium text-ink-primary">{entry.role}</p>
                  <p className="text-sm leading-relaxed text-ink-secondary">{entry.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
