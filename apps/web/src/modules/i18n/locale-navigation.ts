import { isLocale, type Locale } from "@portfolio/content/client";
import { LOCALE_COOKIE_NAME } from "./index";

export function getLocaleSwitchHref(
  pathname: string,
  targetLocale: Locale,
  alternateHref?: string | null,
): string {
  if (alternateHref) return alternateHref;
  const [, currentLocale, ...segments] = pathname.split("/");
  if (!currentLocale || !isLocale(currentLocale)) return `/${targetLocale}`;
  // A translated detail uses a different slug. If it has no counterpart, show its index.
  const section = segments[0];
  if (segments.length > 1 && (section === "cases" || section === "blog")) {
    return `/${targetLocale}/${section}`;
  }
  return [`/${targetLocale}`, ...segments].join("/");
}

export function navigateToLocale(
  href: string,
  targetLocale: Locale,
  push: (href: string, options: { scroll: boolean }) => void,
): void {
  const { pathname, search, hash } = window.location;
  const from = pathname.split("/").filter(Boolean);
  const to = href.split("/").filter(Boolean);
  const isEquivalent = from.length === to.length;
  // biome-ignore lint/suspicious/noDocumentCookie: lightweight first-party locale preference cookie
  document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`;
  push(isEquivalent ? `${href}${search}${hash}` : href, { scroll: !isEquivalent });
}
