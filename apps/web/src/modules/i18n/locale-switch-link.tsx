"use client";

import type { Locale } from "@portfolio/content/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { toHtmlLang } from "./index";
import { navigateToLocale } from "./locale-navigation";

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
  const router = useRouter();

  return (
    <Link
      href={href}
      hrefLang={toHtmlLang(targetLocale)}
      onNavigate={(event) => {
        event.preventDefault();
        navigateToLocale(href, targetLocale, router.push);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
