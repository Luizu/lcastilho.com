import type { Locale, SearchRecord } from "@portfolio/content/client";
import rawSearchIndex from "@portfolio/content/generated/search-index.json";
import { BrandLogo, Container, ThemeToggle } from "@portfolio/design-system";
import Link from "next/link";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";
import { LocaleSwitcher } from "@/modules/i18n/locale-switcher";
import { CommandPalette } from "@/modules/search/command-palette";
import { DesktopNavLinks } from "./desktop-nav-links";
import { MobileNavMenu } from "./mobile-nav-menu";

import styles from "./site-header.module.css";

const SEARCH_RECORDS = rawSearchIndex as readonly SearchRecord[];

export interface SiteHeaderProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const resumeHref = getResumePdfPath(locale);
  const localeRecords = SEARCH_RECORDS.filter((record) => record.locale === locale);

  return (
    <header className={styles.header} data-testid="site-header">
      <Container className={`flex items-center justify-between gap-2 sm:gap-4 ${styles.navFrame}`}>
        <Link
          href={`/${locale}`}
          aria-label={`Luiz Castilho ${dict.nav.home}`}
          data-testid="brand-home-link"
          className="inline-flex shrink-0 items-center rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <BrandLogo tone="auto" />
        </Link>

        <DesktopNavLinks locale={locale} nav={dict.nav} />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <AssistantTriggerButton
            label={dict.nav.consoleShort}
            testId="header-console-trigger"
            className="hidden h-[34px] items-center whitespace-nowrap rounded-[6px] border border-line-subtle bg-surface px-2.5 font-mono text-xs font-medium text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none lg:inline-flex"
          />
          <CommandPalette locale={locale} records={localeRecords} />
          <LocaleSwitcher locale={locale} ariaLabel={dict.switchLocaleLabel} />
          <ThemeToggle
            tone="default"
            darkLabel={dict.themeDarkLabel}
            lightLabel={dict.themeLightLabel}
          />
          <a
            href={resumeHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={dict.nav.cvAriaLabel}
            className="hidden h-[34px] items-center whitespace-nowrap rounded-[6px] bg-ink-primary px-3 font-mono text-xs font-semibold text-ink-inverse transition-colors duration-150 hover:bg-accent hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none sm:inline-flex"
          >
            {dict.nav.cvShort}
          </a>
          <MobileNavMenu locale={locale} dict={dict} resumeHref={resumeHref} />
        </div>
      </Container>
    </header>
  );
}
