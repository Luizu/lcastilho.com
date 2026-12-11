import { describe, expect, it } from "vitest";
import {
  buildKnowledgeChunks,
  buildSearchIndex,
  getContentUrl,
  retrieveTopChunks,
  searchRecords,
} from "./retrieval.ts";
import type { BlogPostDocument, CaseStudyDocument, KnowledgeChunk, SearchRecord } from "./types.ts";

const SAMPLE_RECORDS: readonly SearchRecord[] = [
  {
    id: "case:en:ai-discovery",
    kind: "case",
    locale: "en",
    slug: "ai-discovery",
    translationKey: "ai-discovery",
    title: "Production AI Discovery Assistant",
    summary: "Conversational search with Fastify and OpenSearch.",
    url: "/en/cases/ai-discovery",
    tags: ["OpenSearch", "Fastify", "AI"],
    publishedAt: "2026-12-01",
  },
  {
    id: "case:pt-br:busca-ia",
    kind: "case",
    locale: "pt-br",
    slug: "busca-ia",
    translationKey: "ai-discovery",
    title: "Assistente de Descoberta com IA",
    summary: "Busca conversacional com Fastify e OpenSearch.",
    url: "/pt-br/cases/busca-ia",
    tags: ["OpenSearch", "Fastify", "IA"],
    publishedAt: "2026-12-01",
  },
];

const SAMPLE_CHUNKS: readonly KnowledgeChunk[] = [
  {
    id: "chunk-1",
    kind: "case",
    locale: "en",
    slug: "pos-concurrency",
    title: "POS Performance & Concurrency",
    section: "Redis Cache",
    url: "/en/cases/pos-concurrency#redis-cache",
    text: "Cut PRINT phase latency 75 percent from 155ms to 39ms using event-invalidated Redis cache and lean FOR UPDATE PostgreSQL locks.",
    tags: ["PostgreSQL", "Redis"],
  },
  {
    id: "chunk-2",
    kind: "case",
    locale: "en",
    slug: "ai-discovery",
    title: "Production AI Discovery Assistant",
    section: "OpenSearch Filters",
    url: "/en/cases/ai-discovery#opensearch-filters",
    text: "Translated natural language shopper requests into structured OpenSearch catalog filters with per-tenant model cost budgets.",
    tags: ["OpenSearch", "AI"],
  },
];

const SAMPLE_CASE_DOC: CaseStudyDocument = {
  kind: "case",
  frontmatter: {
    slug: "pos-concurrency",
    translationKey: "pos-concurrency",
    locale: "en",
    index: "01",
    title: "POS Performance & Concurrency",
    summary: "Cut PRINT phase latency 75 percent using Redis cache.",
    company: "Pecege",
    role: "Tech Lead",
    period: "2024",
    featured: true,
    publishedAt: "2026-12-01",
    metrics: [{ value: "39ms", label: "Print latency" }],
    stack: ["PostgreSQL", "Redis"],
  },
  body: "## Redis Cache\n\nEvent-invalidated Redis cache cut latency to 39ms.",
  readingTimeMinutes: 2,
  headings: [{ id: "redis-cache", text: "Redis Cache", level: 2 }],
};

const SAMPLE_BLOG_DOC: BlogPostDocument = {
  kind: "blog",
  frontmatter: {
    slug: "draft-post",
    translationKey: "draft-post",
    locale: "en",
    title: "Draft Post",
    summary: "Should be excluded from search index and knowledge chunks.",
    tags: ["Draft"],
    publishedAt: "2026-12-01",
    draft: true,
  },
  body: "## Secret Draft\n\nNot published yet.",
  readingTimeMinutes: 1,
  headings: [{ id: "secret-draft", text: "Secret Draft", level: 2 }],
};

describe("searchRecords, indexing & BM25 retrieveTopChunks", () => {
  it("builds deterministic URLs for both ContentKind values and locales", () => {
    expect(getContentUrl("case", "en", "ai-discovery")).toBe("/en/cases/ai-discovery");
    expect(getContentUrl("blog", "pt-br", "paginacao-cursor")).toBe("/pt-br/blog/paginacao-cursor");
  });

  it("builds search index and knowledge chunks while skipping draft blog posts", () => {
    const records = buildSearchIndex([SAMPLE_CASE_DOC], [SAMPLE_BLOG_DOC]);
    expect(records).toHaveLength(1);
    expect(records[0]?.url).toBe("/en/cases/pos-concurrency");

    const chunks = buildKnowledgeChunks([SAMPLE_CASE_DOC], [SAMPLE_BLOG_DOC], []);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.url).toBe("/en/cases/pos-concurrency#redis-cache");
  });

  it("filters searchRecords by active locale and matches stack tags", () => {
    const matches = searchRecords(SAMPLE_RECORDS, "opensearch", "en");
    expect(matches).toHaveLength(1);
    expect(matches[0]?.slug).toBe("ai-discovery");
  });

  it("ranks the most relevant chunk first via BM25 scoring", () => {
    const hits = retrieveTopChunks(
      SAMPLE_CHUNKS,
      "How did Luiz cut Redis latency to 39ms?",
      "en",
      2,
    );
    expect(hits[0]?.chunk.slug).toBe("pos-concurrency");
    expect(hits[0]?.score).toBeGreaterThan(hits[1]?.score ?? 0);
  });

  it("ignores ## and ### lines inside fenced code blocks when splitting sections", () => {
    const docWithFencedHashes: CaseStudyDocument = {
      ...SAMPLE_CASE_DOC,
      body: [
        "## Redis Cache",
        "",
        "```bash",
        "## Fake Heading Inside Fence",
        "### Another Fake Subheading",
        "redis-cli ping",
        "```",
        "",
        "Event-invalidated Redis cache cut latency to 39ms.",
      ].join("\n"),
    };

    const chunks = buildKnowledgeChunks([docWithFencedHashes], [], []);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.section).toBe("Redis Cache");
    expect(chunks[0]?.url).toBe("/en/cases/pos-concurrency#redis-cache");
    expect(chunks[0]?.text).not.toContain("Fake Heading Inside Fence");
  });
});
