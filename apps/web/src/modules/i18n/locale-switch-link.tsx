"use client";

import type { Locale } from "@portfolio/content/client";
import type { MouseEvent, ReactNode } from "react";
import { LOCALE_COOKIE_NAME } from "./index";

export interface LocaleSwitchLinkProps {
  readonly href: string;
  readonly targetLocale: Locale;
  readonly className?: string;
  readonly children: ReactNode;
}

export function LocaleSwitchLink({
  href,
  targetLocale,
  className,
  children,
}: LocaleSwitchLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    // biome-ignore lint/suspicious/noDocumentCookie: lightweight first-party locale preference cookie
    document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`;
    window.location.assign(href);
  };

  return (
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
