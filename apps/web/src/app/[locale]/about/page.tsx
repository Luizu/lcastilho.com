import { isLocale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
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
    <div className="py-12 sm:py-16">
      <Container className="space-y-16">
        <header className="grid grid-cols-1 gap-8 border-b border-line-subtle pb-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-8">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
              {dict.aboutPage.indexLabel}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
              {dict.aboutPage.title}
            </h1>
            <p className="max-w-[65ch] text-base leading-relaxed text-ink-secondary">
              {dict.aboutPage.intro}
            </p>
            <div className="pt-1">
              <AssistantTriggerButton label={dict.assistantTriggerLabel} />
            </div>
          </div>

          <div className="flex flex-col justify-end gap-3 md:col-span-4 md:items-end">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
              {dict.aboutPage.resumeHeading}
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <a
                href="/resume/Luiz_Castilho_Resume_EN.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-[4px] border border-line-strong px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent"
              >
                {dict.home.resumeEnLabel}
              </a>
              <a
                href="/resume/Luiz_Castilho_CV_PTBR.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-[4px] border border-line-strong px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent"
              >
                {dict.home.resumePtLabel}
              </a>
            </div>
            <p className="text-xs text-ink-tertiary md:text-right">{dict.aboutPage.resumeNote}</p>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-xl font-semibold tracking-tight text-ink-primary">
              {dict.aboutPage.experienceHeading}
            </h2>
          </div>

          <div className="divide-y divide-line-subtle border-t border-b border-line-subtle md:col-span-8">
            {timeline.map((entry) => (
              <div key={`${entry.company}-${entry.period}`} className="space-y-3 py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-ink-primary">
                      {entry.company}
                      {entry.client ? (
                        <span className="font-normal text-ink-tertiary"> · {entry.client}</span>
                      ) : null}
                    </h3>
                    <p className="text-sm font-medium text-accent">{entry.role}</p>
                  </div>
                  <div className="text-right font-mono text-xs text-ink-tertiary">
                    <p>{entry.period}</p>
                    <p>{entry.location}</p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-ink-secondary">{entry.summary}</p>

                <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-secondary">
                  {entry.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 border-t border-line-subtle pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-xl font-semibold tracking-tight text-ink-primary">
              {dict.aboutPage.skillsHeading}
            </h2>
          </div>

          <div className="divide-y divide-line-subtle border-t border-b border-line-subtle md:col-span-8">
            {skills.map((group) => (
              <div
                key={group.category}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <h3 className="text-sm font-semibold text-ink-primary sm:col-span-5">
                  {group.category}
                </h3>
                <p className="font-mono text-xs leading-relaxed text-ink-secondary sm:col-span-7">
                  {group.items.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 border-t border-line-subtle pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-xl font-semibold tracking-tight text-ink-primary">
              {dict.aboutPage.educationHeading}
            </h2>
          </div>

          <div className="border-t border-b border-line-subtle py-6 md:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink-primary">
                  {education.institution}
                </h3>
                <p className="text-sm text-ink-secondary">{education.degree}</p>
              </div>
              <p className="font-mono text-xs text-ink-tertiary">
                {education.period} · {education.location}
              </p>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
