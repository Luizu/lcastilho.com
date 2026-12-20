import { expect, test } from "vitest";
import type { Draft } from "../drafts/types";
import { makePublicationPlan, publicationPreview } from "./plan";

const draft: Draft = {
  id: "7bfdb180-49ab-4ac4-8e31-5cc66a4e7b21",
  locale: "pt-br",
  revision: "draft-sha",
  updatedAt: "2026-12-19T00:00:00Z",
  frontmatter: {
    slug: "primeiro",
    translationKey: "first",
    title: "Primeiro artigo",
    summary: "Contexto do primeiro artigo",
    tags: ["Node"],
    publishedAt: "2026-12-19",
  },
  body: "# Um artigo\n\nUm trecho com `{ x: 1 }`.",
};
const ptPath = "content/blog/pt-br/primeiro.mdx";
const enPath = "content/blog/en/first.mdx";
const en = {
  ...draft,
  locale: "en" as const,
  frontmatter: { ...draft.frontmatter, slug: "first" },
};

test("publishes a single locale and never stores the private draft marker", () => {
  const plan = makePublicationPlan("publish", draft, [], { [ptPath]: null });
  expect(plan.changes[0]?.content).toMatch(/singleLocale: true/);
  expect(plan.changes[0]?.content).toMatch(/draft: false/);
});
test("publishes both locale states atomically and unpublishes only requested locale", () => {
  const first = makePublicationPlan("publish", draft, [], { [ptPath]: null });
  const ptFile = { path: ptPath, content: first.changes[0]?.content ?? "", sha: "pt-one" };
  const second = makePublicationPlan("publish", en, [ptFile], {
    [ptPath]: "pt-one",
    [enPath]: null,
  });
  expect(second.changes).toHaveLength(2);
  expect(second.changes.every(({ content }) => content?.includes("singleLocale: false"))).toBe(
    true,
  );
  const bilingual = second.changes.map(({ path, content }) => ({
    path,
    content: content ?? "",
    sha: path === ptPath ? "pt-two" : "en-one",
  }));
  const removal = makePublicationPlan("unpublish", en, bilingual, {
    [ptPath]: "pt-two",
    [enPath]: "en-one",
  });
  expect(removal.changes.find(({ path }) => path === enPath)?.content).toBe(null);
  expect(removal.changes.find(({ path }) => path === ptPath)?.content).toMatch(
    /singleLocale: true/,
  );
});
test("does not overwrite stale blobs or let the same translation become two slugs", () => {
  const first = makePublicationPlan("publish", draft, [], { [ptPath]: null });
  const ptFile = { path: ptPath, content: first.changes[0]?.content ?? "", sha: "fresh" };
  expect(() => makePublicationPlan("publish", draft, [ptFile], { [ptPath]: "stale" })).toThrowError(
    /mudou/,
  );
  expect(() =>
    publicationPreview({ ...draft, frontmatter: { ...draft.frontmatter, slug: "novo-slug" } }, [
      ptFile,
    ]),
  ).toThrowError(/slug/);
});
test("allows fenced code but rejects executable MDX or raw component markup at publish", () => {
  expect(() => makePublicationPlan("publish", draft, [], { [ptPath]: null })).not.toThrow();
  expect(() =>
    makePublicationPlan("publish", { ...draft, body: "# Exemplo\n\n<Nota />" }, [], {
      [ptPath]: null,
    }),
  ).toThrowError(/MDX/);
  expect(() =>
    makePublicationPlan("publish", { ...draft, body: "# Exemplo\n\n{conteudo}" }, [], {
      [ptPath]: null,
    }),
  ).toThrowError(/MDX/);
  expect(() =>
    makePublicationPlan(
      "publish",
      { ...draft, body: "# Exemplo\n\nimport Nota from './nota'" },
      [],
      { [ptPath]: null },
    ),
  ).toThrowError(/MDX/);
});
