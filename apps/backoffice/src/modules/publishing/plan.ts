import { blogFrontmatterSchema, parseBlogMdx, validateBilingualParity } from "@portfolio/content";
import matter from "gray-matter";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { mdxjs } from "micromark-extension-mdxjs";
import type { Draft, DraftLocale } from "../drafts/types";
import type { GitChange, GitFile } from "../github";
import { ApiError } from "../http";

export type PublicationAction = "publish" | "unpublish";
export type ExpectedBlobs = Record<string, string | null>;
export interface PublicationPlan {
  changes: GitChange[];
  path: string;
}
interface PublishedPost {
  file: GitFile;
  post: ReturnType<typeof parseBlogMdx>;
}

function metadata(draft: Draft) {
  const parsed = blogFrontmatterSchema.safeParse({
    ...draft.frontmatter,
    locale: draft.locale,
    draft: false,
  });
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).filter(Boolean);
    throw new ApiError(
      422,
      "invalid_frontmatter",
      `Preencha os metadados antes de publicar: ${[...new Set(fields)].join(", ")}.`,
    );
  }
  return parsed.data;
}

function markdownProblem(): never {
  throw new ApiError(
    422,
    "unsupported_mdx",
    "Este texto contém MDX executável ou marcação não suportada para publicação pelo painel. Use Markdown ou mantenha a edição como rascunho.",
  );
}

export function assertPublishableMarkdown(body: string): void {
  if (body.trim().length === 0)
    throw new ApiError(422, "empty_article", "Escreva o artigo antes de publicar.");
  if (Buffer.byteLength(body) > 128 * 1024)
    throw new ApiError(422, "article_too_large", "O artigo excede 128 KiB.");
  const allowedUrl = /^(?:https?:\/\/|mailto:|\/(?!\/)|#|\.{1,2}\/|[A-Za-z0-9_-]+(?=[./]))/i;
  type Node = { type: string; url?: string | undefined; children?: Node[] | undefined };
  function walk(node: Node) {
    if (node.type === "html" || node.type.startsWith("mdx")) markdownProblem();
    if (
      node.url &&
      (!allowedUrl.test(node.url) ||
        [...node.url].some((char) => char.charCodeAt(0) <= 32 || char === "\\"))
    ) {
      markdownProblem();
    }
    node.children?.forEach(walk);
  }
  let root: Node;
  try {
    root = fromMarkdown(body, { extensions: [mdxjs()], mdastExtensions: [mdxFromMarkdown()] });
  } catch {
    markdownProblem();
  }
  walk(root);
}

function parseFile(file: GitFile): PublishedPost {
  // Only YAML frontmatter. Do not use a source-selected frontmatter engine with the public tree.
  if (!/^---\r?\n/.test(file.content)) {
    throw new ApiError(
      422,
      "invalid_content_graph",
      "Há um artigo fora do formato padrão no repositório.",
    );
  }
  try {
    const post = parseBlogMdx(file.content, file.path);
    const valid = file.path === filePath(post.frontmatter.locale, post.frontmatter.slug);
    if (!valid) throw new Error("Mismatched content path");
    return { file, post };
  } catch {
    throw new ApiError(
      422,
      "invalid_content_graph",
      "O conteúdo publicado não passou na validação do blog.",
    );
  }
}

function filePath(locale: DraftLocale, slug: string) {
  return `content/blog/${locale}/${slug}.mdx`;
}
function webPath(locale: DraftLocale, slug: string) {
  return `/${locale}/blog/${slug}`;
}

function relation(draft: Draft, files: GitFile[]) {
  const frontmatter = metadata(draft);
  const posts = files.map(parseFile);
  const activePath = filePath(frontmatter.locale, frontmatter.slug);
  const active = posts.find(({ file }) => file.path === activePath);
  const siblings = posts.filter(
    ({ post }) =>
      !post.frontmatter.draft && post.frontmatter.translationKey === frontmatter.translationKey,
  );
  if (active && active.post.frontmatter.translationKey !== frontmatter.translationKey) {
    throw new ApiError(409, "slug_collision", "Já existe outro artigo nesse slug.");
  }
  if (
    siblings.some(
      ({ post, file }) =>
        post.frontmatter.locale === frontmatter.locale && file.path !== activePath,
    )
  ) {
    throw new ApiError(
      409,
      "published_slug_change",
      "Não é possível mudar o slug de um artigo já publicado por este fluxo.",
    );
  }
  const other = siblings.find(({ post }) => post.frontmatter.locale !== frontmatter.locale);
  return { frontmatter, posts, activePath, active, other };
}

export function publicationPreview(draft: Draft, files: GitFile[]) {
  const { activePath, active, other } = relation(draft, files);
  return {
    activePath,
    paths: [
      { path: activePath, blobSha: active?.file.sha ?? null },
      ...(other ? [{ path: other.file.path, blobSha: other.file.sha }] : []),
    ],
  };
}

export function makePublicationPlan(
  action: PublicationAction,
  draft: Draft,
  files: GitFile[],
  expected: ExpectedBlobs,
): PublicationPlan {
  const { frontmatter, posts, activePath, active, other } = relation(draft, files);
  const preview = publicationPreview(draft, files);
  if (
    Object.keys(expected).length !== preview.paths.length ||
    preview.paths.some(
      ({ path, blobSha }) => !Object.hasOwn(expected, path) || expected[path] !== blobSha,
    )
  ) {
    throw new ApiError(
      409,
      "published_content_changed",
      "O conteúdo publicado mudou. Reabra a confirmação e revise a versão atual.",
    );
  }
  const changes: GitChange[] = [];
  if (action === "publish") {
    assertPublishableMarkdown(draft.body);
    changes.push({
      path: activePath,
      content: matter.stringify(draft.body, { ...frontmatter, singleLocale: !other }),
    });
  } else {
    if (!active || active.post.frontmatter.draft)
      throw new ApiError(409, "already_unpublished", "Este artigo não está publicado.");
    changes.push({ path: activePath, content: null });
  }
  if (other && other.post.frontmatter.singleLocale !== (action === "unpublish")) {
    // Preserve all pre-existing custom frontmatter and the body of the public sibling.
    const original = matter(other.file.content);
    changes.push({
      path: other.file.path,
      content: matter.stringify(original.content, {
        ...original.data,
        singleLocale: action === "unpublish",
      }),
    });
  }
  const changed = new Set(changes.map(({ path }) => path));
  const final = [
    ...posts.filter(({ file }) => !changed.has(file.path)),
    ...changes.flatMap(({ path, content }) =>
      content === null ? [] : [parseFile({ path, content, sha: "" })],
    ),
  ];
  try {
    validateBilingualParity(final.map(({ post }) => post.frontmatter));
  } catch {
    throw new ApiError(
      422,
      "invalid_content_graph",
      "A publicação não passou na validação dos idiomas.",
    );
  }
  return { changes, path: webPath(frontmatter.locale, frontmatter.slug) };
}
