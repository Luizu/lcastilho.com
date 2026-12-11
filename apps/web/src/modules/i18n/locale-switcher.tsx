"use client";

import { isLocale, type Locale } from "@portfolio/content/client";
import { usePathname, useRouter } from "next/navigation";
import { getAlternateLocale, LOCALE_COOKIE_NAME } from "./index";

export interface LocaleSwitcherProps {
  readonly locale: Locale;
  readonly ariaLabel: string;
  readonly alternateHref?: string | undefined;
}

export function LocaleSwitcher({ locale, ariaLabel, alternateHref }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const targetLocale = getAlternateLocale(locale);

  const handleSwitch = () => {
    // biome-ignore lint/suspicious/noDocumentCookie: lightweight first-party locale preference cookie
    document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`;
    if (alternateHref) {
      router.push(alternateHref);
      return;
    }
    const segments = pathname.split("/").filter(Boolean);
    if (segments[0] && isLocale(segments[0])) {
      segments[0] = targetLocale;
      router.push(`/${segments.join("/")}`);
      return;
    }
    router.push(`/${targetLocale}`);
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={ariaLabel}
      data-testid="locale-switcher"
      className="inline-flex h-8 items-center rounded-[4px] border border-line-subtle bg-surface px-2.5 font-mono text-xs font-medium text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
    >
      {locale === "en" ? "EN / PT" : "PT / EN"}
    </button>
  );
}
