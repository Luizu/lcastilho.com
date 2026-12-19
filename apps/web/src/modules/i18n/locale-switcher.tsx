"use client";

import type { Locale } from "@portfolio/content/client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getAlternateLocale, toHtmlLang } from "./index";
import { useLocaleAlternateHref } from "./locale-alternate-context";
import { getLocaleSwitchHref, navigateToLocale } from "./locale-navigation";

export interface LocaleSwitcherProps {
  readonly locale: Locale;
  readonly ariaLabel: string;
  readonly alternateHref?: string | undefined;
}

export function LocaleSwitcher({ locale, ariaLabel, alternateHref }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const contextAlternateHref = useLocaleAlternateHref();
  const targetLocale = getAlternateLocale(locale);
  const router = useRouter();
  const href = getLocaleSwitchHref(pathname, targetLocale, alternateHref ?? contextAlternateHref);

  return (
    <Link
      href={href}
      hrefLang={toHtmlLang(targetLocale)}
      onNavigate={(event) => {
        event.preventDefault();
        navigateToLocale(href, targetLocale, router.push);
      }}
      aria-label={ariaLabel}
      data-testid="locale-switcher"
      className="inline-flex h-[34px] items-center whitespace-nowrap rounded-[6px] px-2 font-mono text-xs font-medium tracking-wide text-ink-secondary transition-colors duration-150 hover:bg-elevated hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
    >
      {locale === "en" ? "EN / PT" : "PT / EN"}
    </Link>
  );
}
