import { isLocale, LOCALES } from "@portfolio/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AssistantDrawer } from "@/modules/assistant/assistant-drawer";
import { getCaseStudies } from "@/modules/content/repository";
import { getDictionary } from "@/modules/i18n";
import { LocaleAlternateProvider } from "@/modules/i18n/locale-alternate-context";
import { LocaleLangSync } from "@/modules/i18n/locale-lang-sync";
import { RouteScene } from "@/modules/navigation/route-scene";
import { SiteFooter } from "@/modules/navigation/site-footer";
import { SiteHeader } from "@/modules/navigation/site-header";
import { buildPersonJsonLd } from "@/modules/seo/json-ld";
import { JsonLd } from "@/modules/seo/json-ld-script";
import { buildRssAlternates, getOpenGraphLocale } from "@/modules/seo/metadata";
import { getSiteUrl } from "@/modules/seo/site-url";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const dict = getDictionary(locale);
  const ogUrl = `/${locale}/og`;

  return {
    title: `Luiz Castilho — ${dict.hero.role}`,
    description: dict.hero.bio,
    alternates: {
      types: buildRssAlternates(locale),
    },
    openGraph: {
      type: "website",
      siteName: "Luiz Castilho",
      locale: getOpenGraphLocale(locale),
      title: `Luiz Castilho — ${dict.hero.role}`,
      description: dict.hero.bio,
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: `Luiz Castilho — ${dict.hero.role}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Luiz Castilho — ${dict.hero.role}`,
      description: dict.hero.bio,
      images: [ogUrl],
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);
  const cases = getCaseStudies(locale);
  const caseLinks = cases.map((item) => ({
    index: item.frontmatter.index,
    title: item.frontmatter.title,
    slug: item.frontmatter.slug,
  }));
  const personJsonLd = buildPersonJsonLd(getSiteUrl());

  return (
    <LocaleAlternateProvider>
      <JsonLd data={personJsonLd} />
      <LocaleLangSync locale={locale} />
      <SiteHeader locale={locale} dict={dict} />
      <RouteScene>{children}</RouteScene>
      <SiteFooter locale={locale} dict={dict} cases={cases} />
      <AssistantDrawer locale={locale} caseLinks={caseLinks} />
    </LocaleAlternateProvider>
  );
}
