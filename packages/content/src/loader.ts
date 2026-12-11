import fs from "node:fs";
import path from "node:path";
import { parseBlogMdx, parseCaseMdx, validateBilingualParity } from "./parser.ts";
import {
  type BlogPostDocument,
  type CaseStudyDocument,
  type KnowledgeChunk,
  LOCALES,
  type Locale,
} from "./types.ts";

function listMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".mdx"))
    .sort()
    .map((name) => path.join(dir, name));
}

export function getCareerSummaryChunks(): KnowledgeChunk[] {
  return [
    {
      id: "career:en:overview",
      kind: "career",
      locale: "en",
      slug: "about",
      title: "Luiz Castilho — Career Profile",
      section: "Experience & Education",
      url: "/en/about",
      text: "Luiz Eduardo Vieira Castilho is a Senior Full Stack Engineer, AI Engineer, and Systems Architect based in Vila Velha, ES, Brazil (remote). Experience: Senior Software Engineer at Stefanini LATAM (NIU / Ri Happy, Nov 2025–Present), Software Engineer & Tech Lead at Pecege (Jul 2022–Oct 2025), Software Engineer Contract at FunderPro Malta (Apr 2023–Aug 2025, +20% acquisition affiliate system, -15% bugs), PRTE Tecnologia / Leroy Merlin (Feb 2022–Jan 2023, Rails to Node microservices + Kafka/Debezium CDC), Tastefy (Apr 2021–Jul 2022, 50k+ active users). B.Sc. Software Engineering, UniCesumar (2020–2024).",
      tags: [
        "TypeScript",
        "Node.js",
        "Next.js",
        "Fastify",
        "NestJS",
        "PostgreSQL",
        "Redis",
        "OpenSearch",
        "Kafka",
        "AWS",
      ],
    },
    {
      id: "career:pt-br:overview",
      kind: "career",
      locale: "pt-br",
      slug: "about",
      title: "Luiz Castilho — Perfil de Carreira",
      section: "Experiência e Formação",
      url: "/pt-br/about",
      text: "Luiz Eduardo Vieira Castilho é Engenheiro de Software Sênior Full Stack, AI Engineer e Arquiteto de Sistemas (Vila Velha, ES, remoto). Experiência: Engenheiro Sênior na Stefanini LATAM (NIU / Ri Happy, Nov 2025–atual), Engenheiro e Tech Lead na Pecege (Jul 2022–Out 2025), FunderPro Malta (Abr 2023–Ago 2025, sistema de afiliados +20% aquisição, -15% bugs), PRTE / Leroy Merlin (Fev 2022–Jan 2023, migração Rails para microsserviços Node.js + CDC Kafka e Debezium), Tastefy (Abr 2021–Jul 2022, 50 mil+ usuários). Bacharelado em Engenharia de Software pela UniCesumar (2020–2024).",
      tags: [
        "TypeScript",
        "Node.js",
        "Next.js",
        "Fastify",
        "NestJS",
        "PostgreSQL",
        "Redis",
        "OpenSearch",
        "Kafka",
        "AWS",
      ],
    },
  ];
}

export function loadAllContent(contentRoot: string): {
  cases: CaseStudyDocument[];
  posts: BlogPostDocument[];
} {
  const cases: CaseStudyDocument[] = [];
  const posts: BlogPostDocument[] = [];

  for (const locale of LOCALES) {
    const caseDir = path.join(contentRoot, "cases", locale);
    for (const file of listMdxFiles(caseDir)) {
      const doc = parseCaseMdx(fs.readFileSync(file, "utf8"), file);
      if (doc.frontmatter.locale !== locale) {
        throw new Error(`Locale mismatch in ${file}: expected "${locale}"`);
      }
      cases.push(doc);
    }

    const blogDir = path.join(contentRoot, "blog", locale);
    for (const file of listMdxFiles(blogDir)) {
      const doc = parseBlogMdx(fs.readFileSync(file, "utf8"), file);
      if (doc.frontmatter.locale !== locale) {
        throw new Error(`Locale mismatch in ${file}: expected "${locale}"`);
      }
      posts.push(doc);
    }
  }

  validateBilingualParity(cases.map((c) => c.frontmatter));
  validateBilingualParity(posts.map((p) => p.frontmatter));

  cases.sort((a, b) => a.frontmatter.index.localeCompare(b.frontmatter.index));
  posts.sort((a, b) => b.frontmatter.publishedAt.localeCompare(a.frontmatter.publishedAt));

  return { cases, posts };
}

export function getCasesByLocale(
  cases: readonly CaseStudyDocument[],
  locale: Locale,
): CaseStudyDocument[] {
  return cases.filter((item) => item.frontmatter.locale === locale);
}

export function getPostsByLocale(
  posts: readonly BlogPostDocument[],
  locale: Locale,
): BlogPostDocument[] {
  return posts.filter((item) => item.frontmatter.locale === locale && !item.frontmatter.draft);
}
