import type { Locale, SearchRecord } from "@portfolio/content/client";
import rawSearchIndex from "@portfolio/content/generated/search-index.json";
import { BrandLogo, Container, ThemeToggle } from "@portfolio/design-system";
import Link from "next/link";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";
import { LocaleSwitcher } from "@/modules/i18n/locale-switcher";
import { CommandPalette } from "@/modules/search/command-palette";
import { MobileNavMenu } from "./mobile-nav-menu";

const SEARCH_RECORDS = rawSearchIndex as readonly SearchRecord[];

export interface SiteHeaderProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const resumeHref = getResumePdfPath(locale);
  const localeRecords = SEARCH_RECORDS.filter((record) => record.locale === locale);

  return (
    <header className="sticky top-0 z-40 border-b border-[#262B34] bg-[#0E1013] text-[#F4F3EF]">
      <Container className="flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <Link
          href={`/${locale}`}
          aria-label={`Luiz Castilho ${dict.nav.home}`}
          data-testid="brand-home-link"
          className="inline-flex shrink-0 items-center rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
        >
          <BrandLogo tone="dark" />
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-6">
          <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
            <Link
              href={`/${locale}/cases`}
              className="whitespace-nowrap text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
            >
              {dict.nav.cases}
            </Link>
            <Link
              href={`/${locale}/blog`}
              className="whitespace-nowrap text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
            >
              {dict.nav.blog}
            </Link>
            <Link
              href={`/${locale}/about`}
              className="whitespace-nowrap text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
            >
              {dict.nav.about}
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="whitespace-nowrap text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
            >
              {dict.nav.contact}
            </Link>
          </nav>

          <span className="hidden h-4 w-px bg-[#262B34] sm:block" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <CommandPalette locale={locale} records={localeRecords} />
            <LocaleSwitcher locale={locale} ariaLabel={dict.switchLocaleLabel} />
            <ThemeToggle
              tone="dark-bar"
              darkLabel={dict.themeDarkLabel}
              lightLabel={dict.themeLightLabel}
            />
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={dict.nav.cvAriaLabel}
              className="hidden h-8 items-center whitespace-nowrap rounded-[4px] bg-[#F4F3EF] px-3 font-mono text-xs font-semibold text-[#111317] transition-colors duration-150 hover:bg-[#DF9142] hover:text-[#111317] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] sm:inline-flex"
            >
              {dict.nav.cvShort}
            </a>
            <MobileNavMenu locale={locale} dict={dict} resumeHref={resumeHref} />
          </div>
        </div>
      </Container>
    </header>
  );
}
