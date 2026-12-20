export const LOCALES = ["en", "pt-br"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export type ContentKind = "case" | "blog";

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "pt-br";
}

export interface MetricItem {
  readonly value: string;
  readonly label: string;
}

export interface CaseStudyFrontmatter {
  readonly slug: string;
  readonly translationKey: string;
  readonly locale: Locale;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly featured: boolean;
  readonly publishedAt: string;
  readonly outcomesHeading?: string | undefined;
  readonly metrics: readonly MetricItem[];
  readonly stack: readonly string[];
  readonly singleLocale?: boolean | undefined;
}

export interface BlogPostFrontmatter {
  readonly slug: string;
  readonly translationKey: string;
  readonly locale: Locale;
  readonly title: string;
  readonly summary: string;
  readonly tags: readonly string[];
  readonly publishedAt: string;
  readonly updatedAt?: string | undefined;
  readonly draft: boolean;
  readonly singleLocale?: boolean | undefined;
}

export interface HeadingEntry {
  readonly id: string;
  readonly text: string;
  readonly level: 2 | 3;
}

export interface CaseStudyDocument {
  readonly kind: "case";
  readonly frontmatter: CaseStudyFrontmatter;
  readonly body: string;
  readonly readingTimeMinutes: number;
  readonly headings: readonly HeadingEntry[];
}

export interface BlogPostDocument {
  readonly kind: "blog";
  readonly frontmatter: BlogPostFrontmatter;
  readonly body: string;
  readonly readingTimeMinutes: number;
  readonly headings: readonly HeadingEntry[];
}

export interface SearchRecord {
  readonly id: string;
  readonly kind: ContentKind;
  readonly locale: Locale;
  readonly slug: string;
  readonly translationKey: string;
  readonly title: string;
  readonly summary: string;
  readonly url: string;
  readonly tags: readonly string[];
  readonly publishedAt: string;
}

export interface KnowledgeChunk {
  readonly id: string;
  readonly kind: "case" | "blog" | "career";
  readonly locale: Locale;
  readonly slug: string;
  readonly title: string;
  readonly section: string;
  readonly url: string;
  readonly text: string;
  readonly tags: readonly string[];
}

export interface ScoredChunk {
  readonly chunk: KnowledgeChunk;
  readonly score: number;
}

export interface ContentManifest {
  readonly cases: Readonly<Record<Locale, readonly string[]>>;
  readonly blog: Readonly<Record<Locale, readonly string[]>>;
}
