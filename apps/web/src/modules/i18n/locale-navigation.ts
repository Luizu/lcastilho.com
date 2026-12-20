import { isLocale, type Locale } from "@portfolio/content/client";
import { LOCALE_COOKIE_NAME } from "./index";

interface LocaleSwitchTarget {
  readonly href: string;
  readonly equivalent: boolean;
  readonly fragments?: Readonly<Record<string, string>>;
}

export interface TranslatedArticle extends LocaleSwitchTarget {
  readonly sourcePath: string;
  readonly equivalent: true;
  readonly fragments: Readonly<Record<string, string>>;
}

export function getLocaleSwitchTarget(
  pathname: string,
  targetLocale: Locale,
  alternate: TranslatedArticle | null,
): LocaleSwitchTarget {
  const [, currentLocale, ...segments] = pathname.split("/");
  if (!currentLocale || !isLocale(currentLocale))
    return { href: `/${targetLocale}`, equivalent: false };
  if (alternate?.sourcePath === pathname) return alternate;

  const [section, detail] = segments;
  if (detail && (section === "cases" || section === "blog"))
    return { href: `/${targetLocale}/${section}`, equivalent: false };

  return { href: [`/${targetLocale}`, ...segments].join("/"), equivalent: true };
}

export function navigateToLocale(
  target: LocaleSwitchTarget,
  targetLocale: Locale,
  push: (href: string, options: { scroll: boolean }) => void,
): void {
  const { search, hash } = window.location;
  const id = hash.slice(1);
  const fragment = target.fragments
    ? Object.hasOwn(target.fragments, id)
      ? `#${target.fragments[id]}`
      : ""
    : hash;
  // biome-ignore lint/suspicious/noDocumentCookie: lightweight first-party locale preference cookie
  document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`;
  push(target.equivalent ? `${target.href}${search}${fragment}` : target.href, {
    scroll: !target.equivalent || (target.fragments !== undefined && Boolean(hash)),
  });
}
