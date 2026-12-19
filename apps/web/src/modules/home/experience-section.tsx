import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import { CareerExperience } from "@/modules/career/career-chapters";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";

const cvLink =
  "inline-flex min-h-11 items-center rounded-md border border-line-subtle px-3.5 font-mono text-xs text-ink-primary hover:border-accent focus-visible:outline-accent";
export function ExperienceSection({
  locale,
  dict,
}: {
  readonly locale: Locale;
  readonly dict: Dictionary;
}) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scroll-mt-24 border-t border-line-faint py-20 sm:py-24"
    >
      <Container>
        <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-accent">
              {dict.home.experienceIndex}
            </p>
            <h2
              id="experience-heading"
              className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl"
            >
              {dict.home.experienceTitle}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["pt-br", "en"] as const).map((lang) => (
              <a
                key={lang}
                className={cvLink}
                href={getResumePdfPath(lang)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {lang === "en" ? dict.home.resumeEnLabel : dict.home.resumePtLabel}
              </a>
            ))}
          </div>
        </header>
        <CareerExperience locale={locale} />
        <Link
          href={`/${locale}/about`}
          className="inline-flex min-h-11 items-center font-mono text-xs font-medium text-accent hover:underline"
        >
          {dict.home.fullAboutLink}
        </Link>
      </Container>
    </section>
  );
}
