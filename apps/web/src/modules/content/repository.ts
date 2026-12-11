import path from "node:path";
import {
  type BlogPostDocument,
  type CaseStudyDocument,
  getCasesByLocale,
  getPostsByLocale,
  type Locale,
  loadAllContent,
} from "@portfolio/content";

function resolveContentRoot(): string {
  const cwd = process.cwd();
  if (cwd.endsWith(path.join("apps", "web"))) {
    return path.resolve(cwd, "../../content");
  }
  return path.resolve(cwd, "content");
}

let cachedContent: { cases: CaseStudyDocument[]; posts: BlogPostDocument[] } | null = null;

function getLoadedContent(): { cases: CaseStudyDocument[]; posts: BlogPostDocument[] } {
  if (process.env.NODE_ENV !== "production") {
    return loadAllContent(resolveContentRoot());
  }
  if (!cachedContent) {
    cachedContent = loadAllContent(resolveContentRoot());
  }
  return cachedContent;
}

export function getCaseStudies(locale: Locale): CaseStudyDocument[] {
  return getCasesByLocale(getLoadedContent().cases, locale);
}

export function getCaseBySlug(locale: Locale, slug: string): CaseStudyDocument | null {
  return getCaseStudies(locale).find((doc) => doc.frontmatter.slug === slug) ?? null;
}

export function findTranslatedCaseHref(
  current: CaseStudyDocument,
  targetLocale: Locale,
): string | null {
  const sibling = getCaseStudies(targetLocale).find(
    (doc) => doc.frontmatter.translationKey === current.frontmatter.translationKey,
  );
  return sibling ? `/${targetLocale}/cases/${sibling.frontmatter.slug}` : null;
}

export function getBlogPosts(locale: Locale): BlogPostDocument[] {
  return getPostsByLocale(getLoadedContent().posts, locale);
}

export function getBlogPostBySlug(locale: Locale, slug: string): BlogPostDocument | null {
  return getBlogPosts(locale).find((doc) => doc.frontmatter.slug === slug) ?? null;
}

export function findTranslatedPostHref(
  current: BlogPostDocument,
  targetLocale: Locale,
): string | null {
  const sibling = getBlogPosts(targetLocale).find(
    (doc) => doc.frontmatter.translationKey === current.frontmatter.translationKey,
  );
  return sibling ? `/${targetLocale}/blog/${sibling.frontmatter.slug}` : null;
}
