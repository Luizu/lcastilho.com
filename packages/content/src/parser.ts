import matter from "gray-matter";
import readingTime from "reading-time";
import { blogFrontmatterSchema, caseFrontmatterSchema } from "./schemas.ts";
import { slugifyHeading } from "./slug.ts";
import {
  type BlogPostDocument,
  type CaseStudyDocument,
  type HeadingEntry,
  LOCALES,
  type Locale,
} from "./types.ts";

export { slugifyHeading };

export function extractHeadings(markdown: string): HeadingEntry[] {
  const headings: HeadingEntry[] = [];
  let inCodeFence = false;

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) {
      continue;
    }
    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!match) {
      continue;
    }
    const hashes = match[1];
    const headingText = match[2];
    if (!hashes || !headingText) {
      continue;
    }
    const level = hashes.length === 2 ? 2 : 3;
    const cleanText = headingText.replaceAll(/`/g, "").trim();
    headings.push({
      id: slugifyHeading(cleanText),
      text: cleanText,
      level,
    });
  }

  return headings;
}

export function parseCaseMdx(raw: string, filePath: string): CaseStudyDocument {
  const parsed = matter(raw);
  const result = caseFrontmatterSchema.safeParse(parsed.data);
  if (!result.success) {
    throw new Error(`Invalid CaseStudy frontmatter in ${filePath}: ${result.error.message}`);
  }
  const body = parsed.content.trim();
  const stats = readingTime(body);

  return {
    kind: "case",
    frontmatter: result.data,
    body,
    readingTimeMinutes: Math.max(1, Math.ceil(stats.minutes)),
    headings: extractHeadings(body),
  };
}

export function parseBlogMdx(raw: string, filePath: string): BlogPostDocument {
  const parsed = matter(raw);
  const result = blogFrontmatterSchema.safeParse(parsed.data);
  if (!result.success) {
    throw new Error(`Invalid BlogPost frontmatter in ${filePath}: ${result.error.message}`);
  }
  const body = parsed.content.trim();
  const stats = readingTime(body);

  return {
    kind: "blog",
    frontmatter: result.data,
    body,
    readingTimeMinutes: Math.max(1, Math.ceil(stats.minutes)),
    headings: extractHeadings(body),
  };
}

export interface ParityCandidate {
  readonly slug: string;
  readonly locale: Locale;
  readonly translationKey: string;
  readonly draft?: boolean | undefined;
  readonly singleLocale?: boolean | undefined;
}

export function validateBilingualParity(docs: readonly ParityCandidate[]): void {
  const groups = new Map<string, Set<Locale>>();

  for (const doc of docs) {
    if (doc.draft || doc.singleLocale) {
      continue;
    }
    const existing = groups.get(doc.translationKey) ?? new Set<Locale>();
    if (existing.has(doc.locale)) {
      throw new Error(
        `Duplicate locale "${doc.locale}" for translationKey "${doc.translationKey}"`,
      );
    }
    existing.add(doc.locale);
    groups.set(doc.translationKey, existing);
  }

  for (const [key, locales] of groups) {
    for (const requiredLocale of LOCALES) {
      if (!locales.has(requiredLocale)) {
        throw new Error(
          `Missing bilingual translation: translationKey "${key}" is missing locale "${requiredLocale}"`,
        );
      }
    }
  }
}
