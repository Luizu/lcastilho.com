import { describe, expect, it } from "vitest";
import { buildPageMetadata, getOpenGraphLocale } from "./metadata";

describe("SEO metadata helper", () => {
  it("maps locales to Open Graph locale codes", () => {
    expect(getOpenGraphLocale("en")).toBe("en_US");
    expect(getOpenGraphLocale("pt-br")).toBe("pt_BR");
  });

  it("preserves RSS alternates alongside page-specific canonical and hreflang", () => {
    const metadata = buildPageMetadata({
      locale: "pt-br",
      title: "Casos de Engenharia — Luiz Castilho",
      description: "Arquitetura em produção.",
      canonicalPath: "/pt-br/cases",
      languages: {
        en: "/en/cases",
        "pt-BR": "/pt-br/cases",
      },
    });

    expect(metadata.alternates?.canonical).toBe("/pt-br/cases");
    expect(metadata.alternates?.languages).toEqual({
      en: "/en/cases",
      "pt-BR": "/pt-br/cases",
    });
    expect(metadata.alternates?.types).toEqual({
      "application/rss+xml": [
        {
          url: "/pt-br/rss.xml",
          title: "Luiz Castilho — Blog Técnico",
        },
      ],
    });
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      siteName: "Luiz Castilho",
      locale: "pt_BR",
      title: "Casos de Engenharia — Luiz Castilho",
      description: "Arquitetura em produção.",
      images: [
        {
          url: "/pt-br/og",
          width: 1200,
          height: 630,
          alt: "Casos de Engenharia — Luiz Castilho",
        },
      ],
    });
  });

  it("sets article metadata and custom OG image when provided", () => {
    const metadata = buildPageMetadata({
      locale: "en",
      title: "PostgreSQL Locks — Luiz Castilho",
      description: "Eliminating retry storms.",
      canonicalPath: "/en/blog/postgres-locks",
      languages: {
        en: "/en/blog/postgres-locks",
        "pt-BR": "/pt-br/blog/locks-postgres",
      },
      type: "article",
      publishedTime: "2026-12-05",
      modifiedTime: "2026-12-08",
      ogImageUrl: "/en/og?title=PostgreSQL+Locks",
      ogImageAlt: "PostgreSQL Locks",
    });

    expect(metadata.openGraph).toMatchObject({
      type: "article",
      siteName: "Luiz Castilho",
      locale: "en_US",
      publishedTime: "2026-12-05",
      modifiedTime: "2026-12-08",
      images: [
        {
          url: "/en/og?title=PostgreSQL+Locks",
          width: 1200,
          height: 630,
          alt: "PostgreSQL Locks",
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["/en/og?title=PostgreSQL+Locks"],
    });
  });
});
