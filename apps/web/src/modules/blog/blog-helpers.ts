import type { BlogPostDocument } from "@portfolio/content";

export function collectUniqueTags(posts: readonly BlogPostDocument[]): string[] {
  const uniqueByLowercase = new Map<string, string>();
  for (const post of posts) {
    for (const tag of post.frontmatter.tags) {
      const trimmed = tag.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!uniqueByLowercase.has(key)) {
        uniqueByLowercase.set(key, trimmed);
      }
    }
  }
  return [...uniqueByLowercase.values()].sort((a, b) => a.localeCompare(b));
}

export function filterPostsByTag(
  posts: readonly BlogPostDocument[],
  activeTag: string | undefined,
): BlogPostDocument[] {
  const trimmed = activeTag?.trim();
  if (!trimmed) {
    return [...posts];
  }
  const normalized = trimmed.toLowerCase();
  return posts.filter((post) =>
    post.frontmatter.tags.some((tag) => tag.toLowerCase() === normalized),
  );
}

export function getAdjacentPosts(
  posts: readonly BlogPostDocument[],
  currentSlug: string,
): { previous: BlogPostDocument | null; next: BlogPostDocument | null } {
  const index = posts.findIndex((post) => post.frontmatter.slug === currentSlug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? (posts[index - 1] ?? null) : null,
    next: index < posts.length - 1 ? (posts[index + 1] ?? null) : null,
  };
}
