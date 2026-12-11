import type { BlogPostDocument, CaseStudyDocument } from "@portfolio/content";
import { describe, expect, it } from "vitest";
import { buildPersonJsonLd, buildTechArticleJsonLd, serializeJsonLd } from "./json-ld";

const SAMPLE_POST: BlogPostDocument = {
  kind: "blog",
  frontmatter: {
    slug: "race-conditions",
    translationKey: "race-conditions",
    locale: "en",
    title: "PostgreSQL & Redis Locks",
    summary: "Eliminating race conditions in distributed systems.",
    tags: ["PostgreSQL", "Redis"],
    publishedAt: "2026-12-05",
    draft: false,
  },
  body: "Body",
  readingTimeMinutes: 4,
  headings: [],
};

const SAMPLE_CASE: CaseStudyDocument = {
  kind: "case",
  frontmatter: {
    slug: "omnichannel-logistics",
    translationKey: "omnichannel-logistics",
    locale: "pt-br",
    index: "01",
    title: "Orquestração Omnicanal",
    company: "Stefanini LATAM",
    role: "Senior Full Stack Engineer",
    period: "2024–Present",
    summary: "Logística omnicanal em escala nacional.",
    metrics: [{ value: "250+", label: "Lojas" }],
    stack: ["Node.js", "PostgreSQL"],
    featured: true,
    publishedAt: "2026-11-10",
  },
  body: "Corpo",
  readingTimeMinutes: 5,
  headings: [],
};

describe("JSON-LD builders", () => {
  it("builds valid schema.org Person payload for Luiz Castilho", () => {
    const data = buildPersonJsonLd("https://lcastilho.com");
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@type"]).toBe("Person");
    expect(data.name).toBe("Luiz Eduardo Vieira Castilho");
    expect(data.alternateName).toBe("Luiz Castilho");
    expect(data.url).toBe("https://lcastilho.com");
    expect(data.sameAs).toContain("https://github.com/Luizu");
    expect(data.sameAs).toContain("https://linkedin.com/in/luiz-castilho");
  });

  it("builds TechArticle JSON-LD for blog posts and case studies", () => {
    const blogData = buildTechArticleJsonLd(SAMPLE_POST, "https://lcastilho.com");
    expect(blogData["@type"]).toBe("TechArticle");
    expect(blogData.url).toBe("https://lcastilho.com/en/blog/race-conditions");
    expect(blogData.inLanguage).toBe("en");
    expect(blogData.headline).toBe("PostgreSQL & Redis Locks");
    expect("dateModified" in blogData).toBe(false);

    const updatedPost: BlogPostDocument = {
      ...SAMPLE_POST,
      frontmatter: {
        ...SAMPLE_POST.frontmatter,
        updatedAt: "2026-12-09",
      },
    };
    const updatedBlogData = buildTechArticleJsonLd(updatedPost, "https://lcastilho.com");
    expect(updatedBlogData.dateModified).toBe("2026-12-09");

    const caseData = buildTechArticleJsonLd(SAMPLE_CASE, "https://lcastilho.com");
    expect(caseData["@type"]).toBe("TechArticle");
    expect(caseData.url).toBe("https://lcastilho.com/pt-br/cases/omnichannel-logistics");
    expect(caseData.inLanguage).toBe("pt-br");
  });

  it("escapes < as \\u003c in serializeJsonLd to prevent script injection", () => {
    const serialized = serializeJsonLd({
      headline: "</script><script>alert(1)</script>",
    });
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003c/script>\\u003cscript>alert(1)\\u003c/script>");
    expect(JSON.parse(serialized)).toEqual({
      headline: "</script><script>alert(1)</script>",
    });
  });
});
