import { isLocale, LOCALES } from "@portfolio/content";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getCaseStudies } from "@/modules/content/repository";
import { getDictionary } from "@/modules/i18n";
import { LocaleAlternateProvider } from "@/modules/i18n/locale-alternate-context";
import { LocaleLangSync } from "@/modules/i18n/locale-lang-sync";
import { SiteFooter } from "@/modules/navigation/site-footer";
import { SiteHeader } from "@/modules/navigation/site-header";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);
  const cases = getCaseStudies(locale);

  return (
    <LocaleAlternateProvider>
      <LocaleLangSync locale={locale} />
      <SiteHeader locale={locale} dict={dict} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} dict={dict} cases={cases} />
    </LocaleAlternateProvider>
  );
}
