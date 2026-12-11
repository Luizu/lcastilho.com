"use client";

import type { Locale } from "@portfolio/content/client";
import { useEffect } from "react";
import { toHtmlLang } from "./index";

export interface LocaleLangSyncProps {
  readonly locale: Locale;
}

export function LocaleLangSync({ locale }: LocaleLangSyncProps) {
  useEffect(() => {
    document.documentElement.lang = toHtmlLang(locale);
  }, [locale]);

  return null;
}
