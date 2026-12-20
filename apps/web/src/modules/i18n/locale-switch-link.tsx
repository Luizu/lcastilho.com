"use client";

import type { Locale } from "@portfolio/content/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { toHtmlLang } from "./index";
import { navigateToLocale, type TranslatedArticle } from "./locale-navigation";

export interface LocaleSwitchLinkProps {
  readonly alternate: TranslatedArticle;
  readonly targetLocale: Locale;
  readonly className?: string;
  readonly children: ReactNode;
}

export function LocaleSwitchLink({
  alternate,
  targetLocale,
  className,
  children,
}: LocaleSwitchLinkProps) {
  const router = useRouter();

  return (
    <Link
      href={alternate.href}
      hrefLang={toHtmlLang(targetLocale)}
      onNavigate={(event) => {
        event.preventDefault();
        navigateToLocale(alternate, targetLocale, router.push);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
