import type { BlogPostDocument } from "@portfolio/content";
import { describe, expect, it } from "vitest";
import { buildRssXml } from "./rss";

const POST_EN: BlogPostDocument = {
  kind: "blog",
  frontmatter: {
    slug: "race-conditions",
    translationKey: "race-conditions",
    locale: "en",
    title: "PostgreSQL & Redis <Locks>",
    summary: `Eliminating race conditions & "retry" 'storms'.`,
    tags: ["PostgreSQL", "Redis"],
    publishedAt: "2026-12-05",
    draft: false,
  },
  body: "Body",
  readingTimeMinutes: 4,
  headings: [],
};

const POST_PT: BlogPostDocument = {
  kind: "blog",
  frontmatter: {
    slug: "condicoes-de-corrida",
    translationKey: "race-conditions",
    locale: "pt-br",
    title: "Locks em PostgreSQL & Redis",
    summary: "Eliminando condições de corrida em produção.",
    tags: ["PostgreSQL"],
    publishedAt: "2026-12-05",
    draft: false,
  },
  body: "Corpo",
  readingTimeMinutes: 4,
  headings: [],
};

describe("buildRssXml", () => {
  it("generates valid escaped RSS 2.0 XML for en locale", () => {
    const xml = buildRssXml("en", [POST_EN], "https://lcastilho.com");
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain(
      '<atom:link href="https://lcastilho.com/en/rss.xml" rel="self" type="application/rss+xml" />',
    );
    expect(xml).toContain("<title>Luiz Castilho — Technical Blog</title>");
    expect(xml).toContain("PostgreSQL &amp; Redis &lt;Locks&gt;");
    expect(xml).toContain(
      "Eliminating race conditions &amp; &quot;retry&quot; &apos;storms&apos;.",
    );
    expect(xml).toContain("<link>https://lcastilho.com/en/blog/race-conditions</link>");
    expect(xml).toContain(
      '<guid isPermaLink="true">https://lcastilho.com/en/blog/race-conditions</guid>',
    );
    expect(xml).toContain("<language>en</language>");
  });

  it("generates localized RSS 2.0 XML for pt-br locale", () => {
    const xml = buildRssXml("pt-br", [POST_PT], "https://lcastilho.com");
    expect(xml).toContain("<title>Luiz Castilho — Blog Técnico</title>");
    expect(xml).toContain("<link>https://lcastilho.com/pt-br/blog/condicoes-de-corrida</link>");
    expect(xml).toContain("<language>pt-br</language>");
  });
});
