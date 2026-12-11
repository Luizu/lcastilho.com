import { slugifyHeading } from "./slug.ts";
import type {
  BlogPostDocument,
  CaseStudyDocument,
  ContentKind,
  KnowledgeChunk,
  Locale,
  ScoredChunk,
  SearchRecord,
} from "./types.ts";

function getLocalePrefix(locale: Locale): string {
  switch (locale) {
    case "en":
      return "/en";
    case "pt-br":
      return "/pt-br";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function getContentUrl(kind: ContentKind, locale: Locale, slug: string): string {
  const prefix = getLocalePrefix(locale);
  switch (kind) {
    case "case":
      return `${prefix}/cases/${slug}`;
    case "blog":
      return `${prefix}/blog/${slug}`;
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled ContentKind: ${String(exhaustive)}`);
    }
  }
}

function tokenize(text: string): string[] {
  return text
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2);
}

export function buildSearchIndex(
  cases: readonly CaseStudyDocument[],
  posts: readonly BlogPostDocument[],
): SearchRecord[] {
  const caseRecords: SearchRecord[] = cases.map((doc) => ({
    id: `case:${doc.frontmatter.locale}:${doc.frontmatter.slug}`,
    kind: "case",
    locale: doc.frontmatter.locale,
    slug: doc.frontmatter.slug,
    translationKey: doc.frontmatter.translationKey,
    title: doc.frontmatter.title,
    summary: doc.frontmatter.summary,
    url: getContentUrl("case", doc.frontmatter.locale, doc.frontmatter.slug),
    tags: [...doc.frontmatter.stack],
    publishedAt: doc.frontmatter.publishedAt,
  }));

  const blogRecords: SearchRecord[] = posts
    .filter((doc) => !doc.frontmatter.draft)
    .map((doc) => ({
      id: `blog:${doc.frontmatter.locale}:${doc.frontmatter.slug}`,
      kind: "blog",
      locale: doc.frontmatter.locale,
      slug: doc.frontmatter.slug,
      translationKey: doc.frontmatter.translationKey,
      title: doc.frontmatter.title,
      summary: doc.frontmatter.summary,
      url: getContentUrl("blog", doc.frontmatter.locale, doc.frontmatter.slug),
      tags: [...doc.frontmatter.tags],
      publishedAt: doc.frontmatter.publishedAt,
    }));

  return [...caseRecords, ...blogRecords];
}

function splitMarkdownSections(
  body: string,
  fallbackSection: string,
): Array<{ section: string; anchor: string; text: string }> {
  const sections: Array<{ section: string; anchor: string; text: string }> = [];
  let currentTitle = fallbackSection;
  let buffer: string[] = [];
  let inCodeFence = false;

  const flush = () => {
    const clean = buffer
      .join("\n")
      .replaceAll(/```[\s\S]*?```/g, " ")
      .replaceAll(/\s+/g, " ")
      .trim();
    if (clean.length > 0) {
      sections.push({
        section: currentTitle,
        anchor: slugifyHeading(currentTitle),
        text: clean.slice(0, 1200),
      });
    }
    buffer = [];
  };

  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      buffer.push(line);
      continue;
    }
    if (!inCodeFence) {
      const headingMatch = /^#{2,3}\s+(.+)$/.exec(trimmed);
      if (headingMatch?.[1]) {
        flush();
        currentTitle = headingMatch[1].replaceAll(/`/g, "").trim();
        continue;
      }
    }
    buffer.push(line);
  }
  flush();

  return sections;
}

export function buildKnowledgeChunks(
  cases: readonly CaseStudyDocument[],
  posts: readonly BlogPostDocument[],
  careerChunks: readonly KnowledgeChunk[],
): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [...careerChunks];

  for (const doc of cases) {
    const sections = splitMarkdownSections(doc.body, doc.frontmatter.title);
    const baseUrl = getContentUrl("case", doc.frontmatter.locale, doc.frontmatter.slug);
    for (const [idx, sec] of sections.entries()) {
      chunks.push({
        id: `case:${doc.frontmatter.locale}:${doc.frontmatter.slug}:${idx}`,
        kind: "case",
        locale: doc.frontmatter.locale,
        slug: doc.frontmatter.slug,
        title: doc.frontmatter.title,
        section: sec.section,
        url: `${baseUrl}#${sec.anchor}`,
        text: `${doc.frontmatter.title}. ${doc.frontmatter.summary} ${sec.text}`,
        tags: [...doc.frontmatter.stack],
      });
    }
  }

  for (const doc of posts) {
    if (doc.frontmatter.draft) {
      continue;
    }
    const sections = splitMarkdownSections(doc.body, doc.frontmatter.title);
    const baseUrl = getContentUrl("blog", doc.frontmatter.locale, doc.frontmatter.slug);
    for (const [idx, sec] of sections.entries()) {
      chunks.push({
        id: `blog:${doc.frontmatter.locale}:${doc.frontmatter.slug}:${idx}`,
        kind: "blog",
        locale: doc.frontmatter.locale,
        slug: doc.frontmatter.slug,
        title: doc.frontmatter.title,
        section: sec.section,
        url: `${baseUrl}#${sec.anchor}`,
        text: `${doc.frontmatter.title}. ${doc.frontmatter.summary} ${sec.text}`,
        tags: [...doc.frontmatter.tags],
      });
    }
  }

  return chunks;
}

export function searchRecords(
  records: readonly SearchRecord[],
  query: string,
  locale: Locale,
  limit = 10,
): SearchRecord[] {
  const scoped = records.filter((record) => record.locale === locale);
  const terms = tokenize(query);
  if (terms.length === 0) {
    return scoped.slice(0, limit);
  }

  const scored = scoped
    .map((record) => {
      const titleTokens = tokenize(record.title);
      const tagTokens = tokenize(record.tags.join(" "));
      const summaryTokens = tokenize(record.summary);
      let score = 0;

      for (const term of terms) {
        if (titleTokens.some((t) => t.includes(term))) score += 5;
        if (tagTokens.some((t) => t.includes(term))) score += 4;
        if (summaryTokens.some((t) => t.includes(term))) score += 2;
      }

      return { record, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((item) => item.record);
}

export function retrieveTopChunks(
  chunks: readonly KnowledgeChunk[],
  query: string,
  locale: Locale,
  topK = 5,
): ScoredChunk[] {
  const queryTerms = tokenize(query);
  if (queryTerms.length === 0 || chunks.length === 0) {
    return [];
  }

  const tokenizedDocs = chunks.map((chunk) => ({
    chunk,
    tokens: tokenize(`${chunk.title} ${chunk.section} ${chunk.tags.join(" ")} ${chunk.text}`),
  }));

  const avgDocLength =
    tokenizedDocs.reduce((sum, item) => sum + item.tokens.length, 0) / tokenizedDocs.length || 1;
  const k1 = 1.5;
  const b = 0.75;
  const docFreq = new Map<string, number>();

  for (const term of new Set(queryTerms)) {
    let count = 0;
    for (const doc of tokenizedDocs) {
      if (doc.tokens.includes(term)) {
        count += 1;
      }
    }
    docFreq.set(term, count);
  }

  const scored: ScoredChunk[] = tokenizedDocs
    .map(({ chunk, tokens }) => {
      const freq = new Map<string, number>();
      for (const token of tokens) {
        freq.set(token, (freq.get(token) ?? 0) + 1);
      }

      let bm25 = 0;
      for (const term of queryTerms) {
        const tf = freq.get(term) ?? 0;
        if (tf === 0) {
          continue;
        }
        const df = docFreq.get(term) ?? 0;
        const idf = Math.log(1 + (tokenizedDocs.length - df + 0.5) / (df + 0.5));
        const numerator = tf * (k1 + 1);
        const denominator = tf + k1 * (1 - b + b * (tokens.length / avgDocLength));
        bm25 += idf * (numerator / denominator);
      }

      const localeBoost = chunk.locale === locale ? 1.35 : 0.9;
      return { chunk, score: bm25 * localeBoost };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, topK);
}
