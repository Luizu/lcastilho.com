import { strict as assert } from "node:assert";
import { test } from "vitest";
import { makeDraftRepository } from "./repository.ts";

test("retains both revisions, reports conflicts and restores privately", async () => {
  const repo = makeDraftRepository();
  const created = await repo.create({ locale: "pt-br", body: "Primeira versão" });
  const edited = await repo.save(created.id, {
    expectedRevision: created.revision,
    body: "Segunda versão",
    frontmatter: created.frontmatter,
  });
  await assert.rejects(
    repo.save(created.id, {
      expectedRevision: created.revision,
      body: "Conflito",
      frontmatter: {},
    }),
    { code: "revision_conflict" },
  );
  assert.equal((await repo.get(created.id))?.body, "Segunda versão");
  const versions = await repo.history(created.id);
  assert.equal(versions.length, 2);
  const restored = await repo.restore(created.id, created.revision, edited.revision);
  assert.equal(restored.body, "Primeira versão");
  assert.notEqual(restored.revision, created.revision);
  await assert.rejects(repo.get("../something"), { code: "invalid_id" });
});
