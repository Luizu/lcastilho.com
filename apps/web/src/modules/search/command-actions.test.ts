import type { SearchRecord } from "@portfolio/content/client";
import { describe, expect, it } from "vitest";
import {
  buildCommandItems,
  CANONICAL_EMAIL,
  getCommandGroupLabel,
  getResumePdfPath,
  moveSelectionIndex,
} from "./command-actions";

const RECORDS: readonly SearchRecord[] = [
  {
    id: "case:en:ai-discovery-search",
    kind: "case",
    locale: "en",
    slug: "ai-discovery-search",
    translationKey: "ai-discovery-search",
    title: "AI Discovery Search",
    summary: "Fastify + OpenSearch multi-tenant product discovery.",
    url: "/en/cases/ai-discovery-search",
    tags: ["TypeScript", "Fastify 5", "OpenSearch", "Zod"],
    publishedAt: "2026-12-01",
  },
  {
    id: "case:pt-br:busca-descoberta-ia",
    kind: "case",
    locale: "pt-br",
    slug: "busca-descoberta-ia",
    translationKey: "ai-discovery-search",
    title: "Busca e Descoberta com IA",
    summary: "Serviço multi-tenant em Fastify e OpenSearch.",
    url: "/pt-br/cases/busca-descoberta-ia",
    tags: ["TypeScript", "Fastify 5", "OpenSearch", "Zod"],
    publishedAt: "2026-12-01",
  },
  {
    id: "blog:en:fixing-postgres-race-conditions-and-retry-storms",
    kind: "blog",
    locale: "en",
    slug: "fixing-postgres-race-conditions-and-retry-storms",
    translationKey: "postgres-race-conditions-retry-storms",
    title: "Fixing PostgreSQL Race Conditions and Payment Retry Storms",
    summary: "Eliminating checkout race errors and gift-card retry storms.",
    url: "/en/blog/fixing-postgres-race-conditions-and-retry-storms",
    tags: ["PostgreSQL", "Redis", "Backend"],
    publishedAt: "2026-12-11",
  },
];

describe("command palette logic", () => {
  it("matches content records by stack keyword and appends quick actions on empty query", () => {
    const emptyItems = buildCommandItems(RECORDS, "", "en");
    expect(emptyItems.some((item) => item.kind === "navigate")).toBe(true);
    expect(emptyItems.some((item) => item.kind === "action")).toBe(true);

    const filtered = buildCommandItems(RECORDS, "OpenSearch", "en");
    expect(filtered[0]?.kind).toBe("navigate");
    if (filtered[0]?.kind === "navigate") {
      expect(filtered[0].href).toBe("/en/cases/ai-discovery-search");
      expect(filtered[0].group).toBe("case");
    }
  });

  it("scopes results to the active locale and supports PT-BR quick action filtering", () => {
    const ptFiltered = buildCommandItems(RECORDS, "OpenSearch", "pt-br");
    expect(ptFiltered).toHaveLength(1);
    expect(ptFiltered[0]?.kind).toBe("navigate");
    if (ptFiltered[0]?.kind === "navigate") {
      expect(ptFiltered[0].href).toBe("/pt-br/cases/busca-descoberta-ia");
    }

    const ptCvActions = buildCommandItems(RECORDS, "curriculo", "pt-br");
    expect(ptCvActions).toHaveLength(1);
    expect(ptCvActions[0]?.kind).toBe("action");
    if (ptCvActions[0]?.kind === "action") {
      expect(ptCvActions[0].actionId).toBe("download-cv");
    }
  });

  it("uses the canonical email address and locale-specific ATS resume paths", () => {
    expect(CANONICAL_EMAIL).toBe("contato@lcastilho.com");

    const emailItems = buildCommandItems(RECORDS, "contato@lcastilho.com", "en");
    expect(emailItems).toHaveLength(1);
    expect(emailItems[0]?.kind).toBe("action");
    if (emailItems[0]?.kind === "action") {
      expect(emailItems[0].actionId).toBe("copy-email");
      expect(emailItems[0].subtitle).toBe("contato@lcastilho.com");
    }

    expect(getResumePdfPath("en")).toBe("/resume/Luiz_Castilho_Resume_EN.pdf");
    expect(getResumePdfPath("pt-br")).toBe("/resume/Luiz_Castilho_CV_PTBR.pdf");

    const contactEn = buildCommandItems(RECORDS, "contact", "en");
    expect(
      contactEn.some((item) => item.kind === "action" && item.actionId === "open-contact"),
    ).toBe(true);

    const contactPt = buildCommandItems(RECORDS, "contato", "pt-br");
    expect(
      contactPt.some((item) => item.kind === "action" && item.actionId === "open-contact"),
    ).toBe(true);

    const assistantEn = buildCommandItems(RECORDS, "Ask AI", "en");
    expect(
      assistantEn.some((item) => item.kind === "action" && item.actionId === "open-assistant"),
    ).toBe(true);

    const assistantPt = buildCommandItems(RECORDS, "Assistente", "pt-br");
    expect(
      assistantPt.some((item) => item.kind === "action" && item.actionId === "open-assistant"),
    ).toBe(true);
  });

  it("wraps keyboard selection index safely across boundaries", () => {
    expect(moveSelectionIndex(0, -1, 4)).toBe(3);
    expect(moveSelectionIndex(3, 1, 4)).toBe(0);
    expect(moveSelectionIndex(1, 1, 4)).toBe(2);
    expect(moveSelectionIndex(0, 1, 0)).toBe(0);
    expect(moveSelectionIndex(0, -5, 4)).toBe(3);
  });

  it("returns localized group labels for every command item variant", () => {
    const [caseItem, blogItem] = buildCommandItems(RECORDS, "", "en");
    const actionItem = buildCommandItems(RECORDS, "theme", "en")[0];

    expect(caseItem && getCommandGroupLabel(caseItem, "en")).toBe("Case");
    expect(blogItem && getCommandGroupLabel(blogItem, "en")).toBe("Blog");
    expect(actionItem && getCommandGroupLabel(actionItem, "en")).toBe("Action");
    expect(actionItem && getCommandGroupLabel(actionItem, "pt-br")).toBe("Ação");
  });
});
