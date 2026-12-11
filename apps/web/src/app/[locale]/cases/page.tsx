import { isLocale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCaseStudies } from "@/modules/content/repository";
import { getDictionary } from "@/modules/i18n";
import { buildPageMetadata } from "@/modules/seo/metadata";

interface CasesPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CasesPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: `${dict.casesPage.title} — Luiz Castilho`,
    description: dict.casesPage.subtitle,
    canonicalPath: `/${locale}/cases`,
    languages: {
      en: "/en/cases",
      "pt-BR": "/pt-br/cases",
    },
  });
}

export default async function CasesPage({ params }: CasesPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const cases = getCaseStudies(locale);

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <header className="max-w-3xl space-y-3 pb-10">
          <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
            {dict.casesPage.indexLabel}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
            {dict.casesPage.title}
          </h1>
          <p className="text-base leading-relaxed text-ink-secondary">{dict.casesPage.subtitle}</p>
        </header>

        <div className="divide-y divide-line-subtle border-t border-b border-line-subtle">
          {cases.map((item) => {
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
                    <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
                      <Link
                        href={href}
                        className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {frontmatter.title}
                      </Link>
                    </h2>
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
                        <span className="font-mono text-lg font-semibold text-accent tabular-nums">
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
      </Container>
    </div>
  );
}
