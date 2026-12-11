import { DEFAULT_LOCALE, isLocale, type Locale } from "@portfolio/content/client";
import { type Dictionary, enDictionary } from "./dictionaries/en";
import { ptBrDictionary } from "./dictionaries/pt-br";

export const LOCALE_COOKIE_NAME = "lc_locale";

export function toHtmlLang(locale: Locale): "en" | "pt-BR" {
  switch (locale) {
    case "en":
      return "en";
    case "pt-br":
      return "pt-BR";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function getLocaleLangInitScript(): string {
  return '(function(){try{var p=window.location.pathname;document.documentElement.lang=(p==="/pt-br"||p.indexOf("/pt-br/")===0)?"pt-BR":"en";}catch(_e){}})();';
}

export function getDictionary(locale: Locale): Dictionary {
  switch (locale) {
    case "en":
      return enDictionary;
    case "pt-br":
      return ptBrDictionary;
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function getAlternateLocale(locale: Locale): Locale {
  switch (locale) {
    case "en":
      return "pt-br";
    case "pt-br":
      return "en";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

interface LanguageRange {
  readonly tag: string;
  readonly q: number;
  readonly index: number;
}

function parseAcceptLanguage(header: string): LanguageRange[] {
  const ranges: LanguageRange[] = [];

  for (const [index, rawPart] of header.split(",").entries()) {
    const segments = rawPart
      .split(";")
      .map((segment) => segment.trim())
      .filter(Boolean);
    const tag = segments[0]?.toLowerCase();
    if (!tag) {
      continue;
    }

    let q = 1;
    for (const param of segments.slice(1)) {
      const match = /^q\s*=\s*([0-9]+(?:\.[0-9]+)?)$/i.exec(param);
      if (match?.[1]) {
        const parsed = Number.parseFloat(match[1]);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          q = parsed;
        }
      }
    }

    if (q > 0) {
      ranges.push({ tag, q, index });
    }
  }

  return ranges.sort((a, b) => b.q - a.q || a.index - b.index);
}

export function negotiateLocale(cookieValue?: string, acceptLanguage?: string): Locale {
  if (cookieValue && isLocale(cookieValue)) {
    return cookieValue;
  }
  if (acceptLanguage) {
    for (const { tag } of parseAcceptLanguage(acceptLanguage)) {
      if (tag === "pt" || tag.startsWith("pt-")) {
        return "pt-br";
      }
      if (tag === "en" || tag.startsWith("en-")) {
        return "en";
      }
    }
  }
  return DEFAULT_LOCALE;
}

export type { Dictionary };
