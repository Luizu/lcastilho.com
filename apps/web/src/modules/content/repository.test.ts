import { describe, expect, it } from "vitest";
import {
  findTranslatedCaseHref,
  findTranslatedPostHref,
  getBlogPostBySlug,
  getBlogPosts,
  getCaseBySlug,
  getCaseStudies,
} from "./repository";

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

  it("returns both inaugural blog posts in reverse-chronological order and maps translated slugs", () => {
    const enPosts = getBlogPosts("en");
    const ptPosts = getBlogPosts("pt-br");

    expect(enPosts).toHaveLength(2);
    expect(ptPosts).toHaveLength(2);
    expect(enPosts.map((p) => p.frontmatter.slug)).toEqual([
      "fixing-postgres-race-conditions-and-retry-storms",
      "how-i-structured-this-portfolio-in-vertical-prs",
    ]);

    const enPost = getBlogPostBySlug("en", "how-i-structured-this-portfolio-in-vertical-prs");
    expect(enPost).not.toBeNull();
    if (enPost) {
      expect(findTranslatedPostHref(enPost, "pt-br")).toBe(
        "/pt-br/blog/como-estruturei-este-portfolio-em-prs-verticais",
      );
    }

    const ptPost = getBlogPostBySlug("pt-br", "resolvendo-race-conditions-postgres-e-retry-storms");
    expect(ptPost).not.toBeNull();
    if (ptPost) {
      expect(findTranslatedPostHref(ptPost, "en")).toBe(
        "/en/blog/fixing-postgres-race-conditions-and-retry-storms",
      );
    }
  });
});
