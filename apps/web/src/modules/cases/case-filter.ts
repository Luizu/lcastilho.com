import type { CaseStudyDocument, CaseStudyFrontmatter } from "@portfolio/content/client";

export type CaseDomain = "commerce" | "payments" | "ai" | "cdc";
export type CaseDomainFilter = "all" | CaseDomain;

export const CASE_DOMAIN_FILTERS: readonly CaseDomainFilter[] = [
  "all",
  "commerce",
  "payments",
  "ai",
  "cdc",
];

type FlagshipKey =
  | "omnichannel-logistics"
  | "checkout-payments-pos"
  | "ai-discovery-search"
  | "backend-migrations-cdc";

function isFlagshipKey(value: string): value is FlagshipKey {
  return (
    value === "omnichannel-logistics" ||
    value === "checkout-payments-pos" ||
    value === "ai-discovery-search" ||
    value === "backend-migrations-cdc"
  );
}

export function resolveCaseDomain(
  frontmatter: Pick<CaseStudyFrontmatter, "translationKey" | "stack">,
): CaseDomain {
  if (isFlagshipKey(frontmatter.translationKey)) {
    switch (frontmatter.translationKey) {
      case "omnichannel-logistics":
        return "commerce";
      case "checkout-payments-pos":
        return "payments";
      case "ai-discovery-search":
        return "ai";
      case "backend-migrations-cdc":
        return "cdc";
      default: {
        const exhaustive: never = frontmatter.translationKey;
        throw new Error(`Unhandled FlagshipKey: ${String(exhaustive)}`);
      }
    }
  }

  const normalizedStack = frontmatter.stack.map((item) => item.toLowerCase()).join(" ");
  if (
    normalizedStack.includes("llm") ||
    normalizedStack.includes("opensearch") ||
    normalizedStack.includes("ai")
  ) {
    return "ai";
  }
  if (normalizedStack.includes("kafka") || normalizedStack.includes("debezium")) {
    return "cdc";
  }
  if (
    normalizedStack.includes("pix") ||
    normalizedStack.includes("epay") ||
    normalizedStack.includes("stripe") ||
    normalizedStack.includes("payment")
  ) {
    return "payments";
  }
  return "commerce";
}

export function filterCasesByDomain(
  cases: readonly CaseStudyDocument[],
  filter: CaseDomainFilter,
): readonly CaseStudyDocument[] {
  switch (filter) {
    case "all":
      return cases;
    case "commerce":
    case "payments":
    case "ai":
    case "cdc":
      return cases.filter((item) => resolveCaseDomain(item.frontmatter) === filter);
    default: {
      const exhaustive: never = filter;
      throw new Error(`Unhandled CaseDomainFilter: ${String(exhaustive)}`);
    }
  }
}
