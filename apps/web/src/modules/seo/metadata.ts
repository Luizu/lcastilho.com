import type { Locale } from "@portfolio/content";
import type { Metadata } from "next";
import { getRssChannelTitle } from "@/modules/seo/rss";

export function getOpenGraphLocale(locale: Locale): "en_US" | "pt_BR" {
  switch (locale) {
    case "en":
      return "en_US";
    case "pt-br":
      return "pt_BR";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function buildRssAlternates(locale: Locale) {
  return {
    "application/rss+xml": [
      {
        url: `/${locale}/rss.xml`,
        title: getRssChannelTitle(locale),
      },
    ],
  };
}

export interface PageMetadataInput {
  readonly locale: Locale;
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly languages: Readonly<Partial<Record<"en" | "pt-BR", string>>>;
  readonly type?: "website" | "article" | undefined;
  readonly publishedTime?: string | undefined;
  readonly modifiedTime?: string | undefined;
  readonly ogImageUrl?: string | undefined;
  readonly ogImageAlt?: string | undefined;
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const {
    locale,
    title,
    description,
    canonicalPath,
    languages,
    type = "website",
    publishedTime,
    modifiedTime,
    ogImageUrl = `/${locale}/og`,
    ogImageAlt = title,
  } = input;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages,
      types: buildRssAlternates(locale),
    },
    openGraph: {
      type,
      siteName: "Luiz Castilho",
      locale: getOpenGraphLocale(locale),
      title,
      description,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
