import { describe, expect, it } from "vitest";
import { extractHeadings, parseBlogMdx, parseCaseMdx, validateBilingualParity } from "./parser";

const SAMPLE_CASE = `---
slug: omnichannel-logistics
translationKey: omnichannel-logistics
locale: en
index: "01"
title: Omnichannel Logistics Across 6 Repos
summary: Led full-stack rollout of shipping rules and unified commerce.
company: Stefanini LATAM (NIU / Ri Happy)
role: Senior Software Engineer
period: Nov 2025 – Present
featured: true
publishedAt: "2026-12-01"
metrics:
  - value: "349k+"
    label: Orders Unified
stack:
  - TypeScript
  - Fastify
---

## Context & Constraints

Built across six repositories.

\`\`\`ts
## Not A Heading Inside Code Fence
\`\`\`

### Idempotent Dispatch

Reduced three manual steps into one webhook-tracked action.
`;

const SAMPLE_BLOG = `---
slug: cursor-pagination-postgres
translationKey: cursor-pagination-postgres
locale: en
title: Cursor Pagination in PostgreSQL
summary: Replacing OFFSET pagination with deterministic keyset cursors.
tags:
  - PostgreSQL
  - Performance
publishedAt: "2026-12-02"
draft: false
---

## Why OFFSET Degrades

Scanning discarded rows gets slower at high page numbers.
`;

describe("MDX parser & bilingual parity", () => {
  it("parses valid CaseStudy MDX and extracts H2/H3 headings while ignoring code fences", () => {
    const doc = parseCaseMdx(SAMPLE_CASE, "content/cases/en/omnichannel-logistics.mdx");
    expect(doc.frontmatter.slug).toBe("omnichannel-logistics");
    expect(doc.readingTimeMinutes).toBeGreaterThanOrEqual(1);
    expect(doc.headings).toEqual([
      { id: "context-constraints", text: "Context & Constraints", level: 2 },
      { id: "idempotent-dispatch", text: "Idempotent Dispatch", level: 3 },
    ]);
  });

  it("parses valid BlogPost MDX and validates frontmatter", () => {
    const doc = parseBlogMdx(SAMPLE_BLOG, "content/blog/en/cursor-pagination-postgres.mdx");
    expect(doc.frontmatter.slug).toBe("cursor-pagination-postgres");
    expect(doc.frontmatter.draft).toBe(false);
    expect(doc.headings).toEqual([
      { id: "why-offset-degrades", text: "Why OFFSET Degrades", level: 2 },
    ]);
  });

  it("throws descriptive error on invalid CaseStudy frontmatter", () => {
    expect(() => parseCaseMdx("---\nslug: INVALID SLUG\n---\nBody", "bad.mdx")).toThrow(
      /Invalid CaseStudy frontmatter in bad\.mdx/,
    );
  });

  it("extracts normalized Portuguese headings without diacritics in IDs", () => {
    expect(extractHeadings("## Arquitetura & Decisões\n### Paginação por Cursor")).toEqual([
      { id: "arquitetura-decisoes", text: "Arquitetura & Decisões", level: 2 },
      { id: "paginacao-por-cursor", text: "Paginação por Cursor", level: 3 },
    ]);
  });

  it("throws when a published translationKey lacks its bilingual sibling", () => {
    expect(() =>
      validateBilingualParity([{ slug: "case-a", locale: "en", translationKey: "case-a" }]),
    ).toThrow(/Missing bilingual translation/i);
  });

  it("throws on duplicate locale for the same translationKey", () => {
    expect(() =>
      validateBilingualParity([
        { slug: "case-a", locale: "en", translationKey: "case-a" },
        { slug: "case-a-dup", locale: "en", translationKey: "case-a" },
      ]),
    ).toThrow(/Duplicate locale/i);
  });

  it("allows singleLocale items, drafts, and complete EN + PT-BR pairs", () => {
    expect(() =>
      validateBilingualParity([
        { slug: "case-a", locale: "en", translationKey: "case-a" },
        { slug: "caso-a", locale: "pt-br", translationKey: "case-a" },
        { slug: "note-pt", locale: "pt-br", translationKey: "note-pt", singleLocale: true },
        { slug: "draft-en", locale: "en", translationKey: "draft-en", draft: true },
      ]),
    ).not.toThrow();
  });
});
