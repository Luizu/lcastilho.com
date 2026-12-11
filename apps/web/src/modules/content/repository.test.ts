import { describe, expect, it } from "vitest";
import { findTranslatedCaseHref, getCaseBySlug, getCaseStudies } from "./repository";

describe("content repository", () => {
  it("returns all 4 real career cases in index order for en and pt-br", () => {
    const enCases = getCaseStudies("en");
    const ptCases = getCaseStudies("pt-br");

    expect(enCases).toHaveLength(4);
    expect(ptCases).toHaveLength(4);
    expect(enCases.map((c) => c.frontmatter.index)).toEqual(["01", "02", "03", "04"]);
    expect(ptCases.map((c) => c.frontmatter.index)).toEqual(["01", "02", "03", "04"]);
    expect(enCases[0]?.frontmatter.slug).toBe("omnichannel-logistics-unified-commerce");
    expect(enCases[1]?.frontmatter.slug).toBe("checkout-payments-pos-concurrency");
  });

  it("maps translated case slugs across locales via translationKey", () => {
    const enCase01 = getCaseBySlug("en", "omnichannel-logistics-unified-commerce");
    expect(enCase01).not.toBeNull();
    if (enCase01) {
      expect(findTranslatedCaseHref(enCase01, "pt-br")).toBe(
        "/pt-br/cases/logistica-omnicanal-comercio-unificado",
      );
    }

    const ptCase02 = getCaseBySlug("pt-br", "checkout-pagamentos-concorrencia-pdv");
    expect(ptCase02).not.toBeNull();
    if (ptCase02) {
      expect(findTranslatedCaseHref(ptCase02, "en")).toBe(
        "/en/cases/checkout-payments-pos-concurrency",
      );
    }
  });
});
