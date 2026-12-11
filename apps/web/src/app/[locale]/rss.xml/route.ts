import { isLocale } from "@portfolio/content";
import { getBlogPosts } from "@/modules/content/repository";
import { buildRssXml } from "@/modules/seo/rss";
import { getSiteUrl } from "@/modules/seo/site-url";

export async function GET(_request: Request, context: { params: Promise<{ locale: string }> }) {
  const { locale } = await context.params;
  if (!isLocale(locale)) {
    return new Response("Not Found", { status: 404 });
  }

  const xml = buildRssXml(locale, getBlogPosts(locale), getSiteUrl());
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
