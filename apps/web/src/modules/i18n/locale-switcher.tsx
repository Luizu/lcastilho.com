"use client";

import { isLocale, type Locale } from "@portfolio/content/client";
import { usePathname } from "next/navigation";
import { getAlternateLocale, LOCALE_COOKIE_NAME } from "./index";
import { useLocaleAlternateHref } from "./locale-alternate-context";

export interface LocaleSwitcherProps {
  readonly locale: Locale;
  readonly ariaLabel: string;
  readonly alternateHref?: string | undefined;
}

export function LocaleSwitcher({ locale, ariaLabel, alternateHref }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const contextAlternateHref = useLocaleAlternateHref();
  const targetLocale = getAlternateLocale(locale);
  const resolvedAlternate = alternateHref ?? contextAlternateHref ?? undefined;

  const resolveTargetHref = (): string => {
    if (resolvedAlternate) {
      return resolvedAlternate;
    }
    const segments = pathname.split("/").filter(Boolean);
    if (segments[0] && isLocale(segments[0])) {
      segments[0] = targetLocale;
      return `/${segments.join("/")}`;
    }
    return `/${targetLocale}`;
  };

  const handleSwitch = () => {
    // biome-ignore lint/suspicious/noDocumentCookie: lightweight first-party locale preference cookie
    document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`;
    window.location.assign(resolveTargetHref());
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={ariaLabel}
      data-testid="locale-switcher"
      className="inline-flex h-8 items-center whitespace-nowrap px-1.5 font-mono text-xs font-medium tracking-wide text-[#A6ACB8] transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
    >
      {locale === "en" ? "EN / PT" : "PT / EN"}
    </button>
  );
}
