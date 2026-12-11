import { LOCALES } from "@portfolio/content";
import type { MetadataRoute } from "next";
import {
  findTranslatedCaseHref,
  findTranslatedPostHref,
  getBlogPosts,
  getCaseStudies,
} from "@/modules/content/repository";
import { getAlternateLocale, toHtmlLang } from "@/modules/i18n";
import { getSiteUrl } from "@/modules/seo/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const pathSuffix of ["", "/cases", "/blog", "/about", "/contact"]) {
      entries.push({
        url: `${siteUrl}/${locale}${pathSuffix}`,
        lastModified: new Date(),
        alternates: {
          languages: {
            en: `${siteUrl}/en${pathSuffix}`,
            "pt-BR": `${siteUrl}/pt-br${pathSuffix}`,
          },
        },
      });
    }

    const otherLocale = getAlternateLocale(locale);
    const currentHrefLang = toHtmlLang(locale);
    const otherHrefLang = toHtmlLang(otherLocale);

    for (const c of getCaseStudies(locale)) {
      const url = `${siteUrl}/${locale}/cases/${c.frontmatter.slug}`;
      const translatedHref = findTranslatedCaseHref(c, otherLocale);
      entries.push({
        url,
        lastModified: new Date(c.frontmatter.publishedAt),
        ...(translatedHref
          ? {
              alternates: {
                languages: {
                  [currentHrefLang]: url,
                  [otherHrefLang]: `${siteUrl}${translatedHref}`,
                },
              },
            }
          : {}),
      });
    }

    for (const p of getBlogPosts(locale)) {
      const url = `${siteUrl}/${locale}/blog/${p.frontmatter.slug}`;
      const translatedHref = findTranslatedPostHref(p, otherLocale);
      entries.push({
        url,
        lastModified: new Date(p.frontmatter.updatedAt ?? p.frontmatter.publishedAt),
        ...(translatedHref
          ? {
              alternates: {
                languages: {
                  [currentHrefLang]: url,
                  [otherHrefLang]: `${siteUrl}${translatedHref}`,
                },
              },
            }
          : {}),
      });
    }
  }

  return entries;
}
