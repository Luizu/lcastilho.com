import type { BlogPostDocument, CaseStudyDocument } from "@portfolio/content";

export function buildPersonJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Luiz Eduardo Vieira Castilho",
    alternateName: "Luiz Castilho",
    jobTitle: "Senior Full Stack Engineer, AI Engineer & Systems Architect",
    url: siteUrl,
    sameAs: ["https://linkedin.com/in/luiz-castilho", "https://github.com/Luizu"],
  } as const;
}

export function buildTechArticleJsonLd(doc: CaseStudyDocument | BlogPostDocument, siteUrl: string) {
  let segment: "cases" | "blog";
  let dateModified: string | undefined;

  switch (doc.kind) {
    case "case":
      segment = "cases";
      break;
    case "blog":
      segment = "blog";
      dateModified = doc.frontmatter.updatedAt;
      break;
    default: {
      const exhaustive: never = doc;
      throw new Error(`Unhandled ContentKind: ${String(exhaustive)}`);
    }
  }

  const url = `${siteUrl}/${doc.frontmatter.locale}/${segment}/${doc.frontmatter.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: doc.frontmatter.title,
    description: doc.frontmatter.summary,
    datePublished: doc.frontmatter.publishedAt,
    ...(dateModified ? { dateModified } : {}),
    inLanguage: doc.frontmatter.locale,
    url,
    author: {
      "@type": "Person",
      name: "Luiz Castilho",
      url: siteUrl,
    },
  } as const;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
