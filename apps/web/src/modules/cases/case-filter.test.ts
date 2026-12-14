import type { CaseStudyDocument } from "@portfolio/content";
import { describe, expect, it } from "vitest";
import { filterCasesByDomain, resolveCaseDomain } from "./case-filter";

function makeCase(translationKey: string, stack: string[]): CaseStudyDocument {
  return {
    kind: "case",
    body: "",
    readingTimeMinutes: 4,
    headings: [],
    frontmatter: {
      slug: translationKey,
      translationKey,
      locale: "en",
      index: "01",
      title: translationKey,
      summary: "summary",
      company: "Acme",
      role: "Senior Engineer",
      period: "2026",
      featured: true,
      publishedAt: "2026-12-01",
      metrics: [{ value: "99.9%", label: "Uptime" }],
      stack,
    },
  };
}

describe("case-filter", () => {
  it("maps flagship translation keys to their exact domains", () => {
    expect(resolveCaseDomain({ translationKey: "omnichannel-logistics", stack: [] })).toBe(
      "commerce",
    );
    expect(resolveCaseDomain({ translationKey: "checkout-payments-pos", stack: [] })).toBe(
      "payments",
    );
    expect(resolveCaseDomain({ translationKey: "ai-discovery-search", stack: [] })).toBe("ai");
    expect(resolveCaseDomain({ translationKey: "backend-migrations-cdc", stack: [] })).toBe("cdc");
  });

  it("infers domains for future MDX cases from stack keywords without manual registration", () => {
    expect(
      resolveCaseDomain({ translationKey: "future-llm-rag", stack: ["OpenSearch", "LLM"] }),
    ).toBe("ai");
    expect(
      resolveCaseDomain({ translationKey: "future-kafka-cdc", stack: ["Kafka", "Debezium"] }),
    ).toBe("cdc");
    expect(
      resolveCaseDomain({ translationKey: "future-pix-gateway", stack: ["PIX", "Redis"] }),
    ).toBe("payments");
    expect(
      resolveCaseDomain({ translationKey: "future-order-hub", stack: ["Next.js", "PostgreSQL"] }),
    ).toBe("commerce");
  });

  it("filters case documents cleanly by selected domain", () => {
    const docs = [
      makeCase("omnichannel-logistics", ["Fastify"]),
      makeCase("checkout-payments-pos", ["Redis"]),
      makeCase("ai-discovery-search", ["OpenSearch"]),
      makeCase("backend-migrations-cdc", ["Kafka"]),
    ];

    expect(filterCasesByDomain(docs, "all")).toHaveLength(4);
    expect(filterCasesByDomain(docs, "payments").map((d) => d.frontmatter.translationKey)).toEqual([
      "checkout-payments-pos",
    ]);
    expect(filterCasesByDomain(docs, "ai").map((d) => d.frontmatter.translationKey)).toEqual([
      "ai-discovery-search",
    ]);
  });
});
