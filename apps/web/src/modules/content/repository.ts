import path from "node:path";
import {
  type BlogPostDocument,
  type CaseStudyDocument,
  getCasesByLocale,
  getPostsByLocale,
  type Locale,
  loadAllContent,
} from "@portfolio/content";
import type { TranslatedArticle } from "@/modules/i18n/locale-navigation";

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

type Article = CaseStudyDocument | BlogPostDocument;

function findTranslatedArticle(
  current: Article,
  candidates: readonly Article[],
  section: "cases" | "blog",
): TranslatedArticle | null {
  const sibling = candidates.find(
    (doc) => doc.frontmatter.translationKey === current.frontmatter.translationKey,
  );
  if (!sibling) return null;

  // Translations keep the same section outline. Only pair translated titles by position
  // when the outlines still match; shared IDs remain valid regardless of the outline.
  const source = current.headings;
  const target = sibling.headings;
  const sameOutline =
    source.length === target.length &&
    source.every((heading, i) => heading.level === target[i]?.level);
  const targetIds = new Set(target.map(({ id }) => id));
  const fragments: [string, string][] = [];
  for (const [i, heading] of source.entries()) {
    const counterpart = targetIds.has(heading.id)
      ? heading.id
      : sameOutline
        ? target[i]?.id
        : undefined;
    if (counterpart) fragments.push([heading.id, counterpart]);
  }

  const articlePath = (article: Article) =>
    `/${article.frontmatter.locale}/${section}/${article.frontmatter.slug}`;
  return {
    sourcePath: articlePath(current),
    href: articlePath(sibling),
    equivalent: true,
    fragments: Object.fromEntries(fragments),
  };
}

export function findTranslatedCaseNavigation(current: CaseStudyDocument, targetLocale: Locale) {
  return findTranslatedArticle(current, getCaseStudies(targetLocale), "cases");
}

export function findTranslatedCaseHref(
  current: CaseStudyDocument,
  targetLocale: Locale,
): string | null {
  return findTranslatedCaseNavigation(current, targetLocale)?.href ?? null;
}

export function getBlogPosts(locale: Locale): BlogPostDocument[] {
  return getPostsByLocale(getLoadedContent().posts, locale);
}

export function getBlogPostBySlug(locale: Locale, slug: string): BlogPostDocument | null {
  return getBlogPosts(locale).find((doc) => doc.frontmatter.slug === slug) ?? null;
}

export function findTranslatedPostNavigation(current: BlogPostDocument, targetLocale: Locale) {
  return findTranslatedArticle(current, getBlogPosts(targetLocale), "blog");
}

export function findTranslatedPostHref(
  current: BlogPostDocument,
  targetLocale: Locale,
): string | null {
  return findTranslatedPostNavigation(current, targetLocale)?.href ?? null;
}
