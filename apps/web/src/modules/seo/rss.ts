import type { BlogPostDocument, Locale } from "@portfolio/content";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function getRssChannelTitle(locale: Locale): string {
  switch (locale) {
    case "en":
      return "Luiz Castilho — Technical Blog";
    case "pt-br":
      return "Luiz Castilho — Blog Técnico";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

function getRssChannelDescription(locale: Locale): string {
  switch (locale) {
    case "en":
      return "Senior Full Stack, AI & Systems Architecture";
    case "pt-br":
      return "Engenharia Full Stack Sênior, IA & Arquitetura de Sistemas";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function buildRssXml(
  locale: Locale,
  posts: readonly BlogPostDocument[],
  siteUrl: string,
): string {
  const items = posts
    .map((post) => {
      const url = `${siteUrl}/${locale}/blog/${post.frontmatter.slug}`;
      return [
        "    <item>",
        `      <title>${escapeXml(post.frontmatter.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${new Date(`${post.frontmatter.publishedAt}T00:00:00Z`).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.frontmatter.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const feedUrl = `${siteUrl}/${locale}/rss.xml`;
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(getRssChannelTitle(locale))}</title>`,
    `    <link>${escapeXml(`${siteUrl}/${locale}/blog`)}</link>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(getRssChannelDescription(locale))}</description>`,
    `    <language>${locale}</language>`,
  ];

  if (items.length > 0) {
    lines.push(items);
  }

  lines.push("  </channel>", "</rss>", "");

  return lines.join("\n");
}
