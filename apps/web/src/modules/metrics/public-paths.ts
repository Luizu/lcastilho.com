import type { ContentManifest } from "@portfolio/content";
import manifestJson from "@portfolio/content/generated/manifest.json";

const manifest = manifestJson as ContentManifest;
export function publicMetricPaths() {
  return (["en", "pt-br"] as const).flatMap((locale) => [
    ...["", "/about", "/contact", "/cases", "/blog"].map((suffix) => `/${locale}${suffix}`),
    ...manifest.blog[locale].map((slug) => `/${locale}/blog/${slug}`),
    ...manifest.cases[locale].map((slug) => `/${locale}/cases/${slug}`),
  ]);
}
