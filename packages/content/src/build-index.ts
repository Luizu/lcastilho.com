import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getCareerSummaryChunks, loadAllContent } from "./loader.ts";
import { buildKnowledgeChunks, buildSearchIndex } from "./retrieval.ts";
import type { ContentManifest } from "./types.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");
const contentRoot = path.join(repoRoot, "content");
const outDir = path.resolve(__dirname, "../generated");

const { cases, posts } = loadAllContent(contentRoot);
const searchIndex = buildSearchIndex(cases, posts);
const knowledgeChunks = buildKnowledgeChunks(cases, posts, getCareerSummaryChunks());
const manifest: ContentManifest = {
  cases: {
    en: cases.filter((c) => c.frontmatter.locale === "en").map((c) => c.frontmatter.slug),
    "pt-br": cases.filter((c) => c.frontmatter.locale === "pt-br").map((c) => c.frontmatter.slug),
  },
  blog: {
    en: posts
      .filter((p) => p.frontmatter.locale === "en" && !p.frontmatter.draft)
      .map((p) => p.frontmatter.slug),
    "pt-br": posts
      .filter((p) => p.frontmatter.locale === "pt-br" && !p.frontmatter.draft)
      .map((p) => p.frontmatter.slug),
  },
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "search-index.json"),
  `${JSON.stringify(searchIndex, null, 2)}\n`,
);
fs.writeFileSync(
  path.join(outDir, "knowledge-chunks.json"),
  `${JSON.stringify(knowledgeChunks, null, 2)}\n`,
);
fs.writeFileSync(path.join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `[content] Indexed ${cases.length} cases, ${posts.length} posts, ${knowledgeChunks.length} knowledge chunks.`,
);
