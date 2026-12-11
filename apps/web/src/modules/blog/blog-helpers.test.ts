import type { BlogPostDocument } from "@portfolio/content";
import { describe, expect, it } from "vitest";
import { collectUniqueTags, filterPostsByTag, getAdjacentPosts } from "./blog-helpers";

function makePost(slug: string, tags: string[]): BlogPostDocument {
  return {
    kind: "blog",
    frontmatter: {
      slug,
      translationKey: slug,
      locale: "en",
      title: slug,
      summary: "Summary text for testing blog helper behavior.",
      tags,
      publishedAt: "2026-12-01",
      draft: false,
    },
    body: "## Intro\nBody",
    readingTimeMinutes: 3,
    headings: [{ id: "intro", text: "Intro", level: 2 }],
  };
}

describe("blog helpers", () => {
  const posts = [
    makePost("post-1", ["Architecture", "Next.js"]),
    makePost("post-2", ["PostgreSQL", "Architecture"]),
    makePost("post-3", ["Redis"]),
  ];

  it("collects deduplicated alphabetically sorted tags", () => {
    expect(collectUniqueTags(posts)).toEqual(["Architecture", "Next.js", "PostgreSQL", "Redis"]);
  });

  it("deduplicates tags case-insensitively while preserving first-seen display casing", () => {
    const mixedCasingPosts = [
      makePost("post-a", ["PostgreSQL", "TypeScript"]),
      makePost("post-b", ["postgresql", "typescript", "Redis"]),
    ];
    expect(collectUniqueTags(mixedCasingPosts)).toEqual(["PostgreSQL", "Redis", "TypeScript"]);
  });

  it("filters posts case-insensitively by tag", () => {
    expect(filterPostsByTag(posts, "architecture").map((p) => p.frontmatter.slug)).toEqual([
      "post-1",
      "post-2",
    ]);
    expect(filterPostsByTag(posts, undefined)).toHaveLength(3);
    expect(filterPostsByTag(posts, "  ")).toHaveLength(3);
  });

  it("computes previous and next posts accurately", () => {
    const middle = getAdjacentPosts(posts, "post-2");
    expect(middle.previous?.frontmatter.slug).toBe("post-1");
    expect(middle.next?.frontmatter.slug).toBe("post-3");

    const first = getAdjacentPosts(posts, "post-1");
    expect(first.previous).toBeNull();
    expect(first.next?.frontmatter.slug).toBe("post-2");

    const last = getAdjacentPosts(posts, "post-3");
    expect(last.previous?.frontmatter.slug).toBe("post-2");
    expect(last.next).toBeNull();

    const missing = getAdjacentPosts(posts, "does-not-exist");
    expect(missing).toEqual({ previous: null, next: null });
  });
});
