import { isLocale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseFilterGrid } from "@/modules/cases/case-filter-grid";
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
    <div className="py-14 sm:py-20">
      <Container className="space-y-12">
        <header className="max-w-3xl space-y-3">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
            {dict.casesPage.indexLabel}
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-ink-primary sm:text-5xl">
            {dict.casesPage.title}
          </h1>
          <p className="max-w-[60ch] text-base leading-relaxed text-ink-secondary sm:text-lg">
            {dict.casesPage.subtitle}
          </p>
        </header>

        <CaseFilterGrid locale={locale} dict={dict} cases={cases} />
      </Container>
    </div>
  );
}
