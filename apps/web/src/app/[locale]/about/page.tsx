import { isLocale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { CareerGitTimeline } from "@/modules/career/career-git-timeline";
import {
  getEducation,
  getExperienceTimeline,
  getSkillGroups,
} from "@/modules/career/timeline-data";
import { getDictionary } from "@/modules/i18n";
import { buildPageMetadata } from "@/modules/seo/metadata";

interface AboutPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: `${dict.nav.about} — ${dict.aboutPage.title}`,
    description: dict.aboutPage.intro,
    canonicalPath: `/${locale}/about`,
    languages: {
      en: "/en/about",
      "pt-BR": "/pt-br/about",
    },
  });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const timeline = getExperienceTimeline(locale);
  const skills = getSkillGroups(locale);
  const education = getEducation(locale);

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-20">
        <header className="grid grid-cols-1 gap-8 border-b border-line-faint pb-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-8">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.aboutPage.indexLabel}
            </p>
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-ink-primary sm:text-5xl">
              {dict.aboutPage.title}
              <span className="text-accent">.</span>
            </h1>
            <p className="max-w-[64ch] text-base leading-relaxed text-ink-secondary sm:text-lg">
              {dict.aboutPage.intro}
            </p>
            <div className="pt-1">
              <AssistantTriggerButton
                label={dict.assistantTriggerLabel}
                className="inline-flex h-10 items-center gap-2 rounded-[6px] border border-line-subtle bg-surface px-4 font-mono text-xs font-medium text-accent transition-colors duration-150 hover:border-accent-ring hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              />
            </div>
          </div>

          <div className="flex flex-col justify-end gap-3 md:col-span-4 md:items-end">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
              {dict.aboutPage.resumeHeading}
            </p>
            <div className="flex flex-wrap gap-2.5 md:justify-end">
              <a
                href="/resume/Luiz_Castilho_Resume_EN.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center rounded-[6px] border border-line-subtle bg-surface px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent-ring hover:text-accent"
              >
                {dict.home.resumeEnLabel}
              </a>
              <a
                href="/resume/Luiz_Castilho_CV_PTBR.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center rounded-[6px] border border-line-subtle bg-surface px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent-ring hover:text-accent"
              >
                {dict.home.resumePtLabel}
              </a>
            </div>
            <p className="text-xs text-ink-tertiary md:text-right">{dict.aboutPage.resumeNote}</p>
          </div>
        </header>

        <section className="space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-3xl">
              {dict.aboutPage.experienceHeading}
            </h2>
            <p className="font-mono text-xs text-ink-tertiary">{dict.home.gitLogCommand}</p>
          </div>
          <CareerGitTimeline entries={timeline} variant="full" />
        </section>

        <section className="space-y-8 border-t border-line-faint pt-14">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-3xl">
            {dict.aboutPage.skillsHeading}
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {skills.map((group) => (
              <div
                key={group.category}
                className="space-y-3 rounded-[8px] border border-line-faint bg-surface p-6"
              >
                <h3 className="text-base font-semibold text-ink-primary">{group.category}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-line-subtle bg-canvas px-2.5 py-0.5 font-mono text-xs text-ink-secondary"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 border-t border-line-faint pt-14">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-3xl">
            {dict.aboutPage.educationHeading}
          </h2>

          <div className="flex flex-wrap items-baseline justify-between gap-4 rounded-[8px] border border-line-faint bg-surface p-6">
            <div>
              <h3 className="text-lg font-semibold text-ink-primary">{education.institution}</h3>
              <p className="text-sm text-ink-secondary">{education.degree}</p>
            </div>
            <p className="font-mono text-xs text-ink-tertiary">
              {education.period} · {education.location}
            </p>
          </div>
        </section>
      </Container>
    </div>
  );
}
