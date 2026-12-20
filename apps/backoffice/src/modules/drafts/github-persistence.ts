import type { GitFile, GitHubRepository } from "../github";
import { ApiError } from "../http";
import { assertDraftId, type DraftPersistence, revisionConflict } from "./repository";
import { parseDraftRecord } from "./schema";
import type { Draft, DraftRecord } from "./types";

const folder = "drafts/";
function filePath(id: string): string {
  assertDraftId(id);
  return `${folder + id}.json`;
}
function fromFile(file: GitFile | null, id: string): Draft | null {
  if (!file) return null;
  let data: DraftRecord;
  try {
    data = parseDraftRecord(JSON.parse(file.content));
  } catch {
    throw new ApiError(503, "draft_invalid", "O armazenamento retornou um rascunho inválido.");
  }
  if (data.id !== id)
    throw new ApiError(503, "draft_invalid", "O rascunho não corresponde ao arquivo.");
  return { ...data, revision: file.sha };
}

export function makeGitHubDraftPersistence(git: GitHubRepository): DraftPersistence {
  return {
    async list() {
      const head = await git.head();
      const files = (await git.directory("drafts", head)).filter(({ path }) =>
        /^drafts\/[0-9a-f-]{36}\.json$/i.test(path),
      );
      const drafts: Draft[] = [];
      for (let i = 0; i < files.length; i += 8) {
        const batch = await Promise.all(
          files
            .slice(i, i + 8)
            .map(async ({ path }) =>
              fromFile(await git.read(path, head), path.slice(folder.length, -5)),
            ),
        );
        drafts.push(...batch.filter((draft): draft is Draft => Boolean(draft)));
      }
      return drafts;
    },
    async read(id) {
      return fromFile(await git.read(filePath(id)), id);
    },
    async save(record, expectedRevision) {
      const path = filePath(record.id);
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const head = await git.head();
        const current = await git.read(path, head);
        if ((current?.sha ?? null) !== expectedRevision) throw revisionConflict();
        try {
          const sha = await git.commit(
            head,
            [{ path, content: `${JSON.stringify(record, null, 2)}\n` }],
            "Save private blog draft",
          );
          const saved = fromFile(await git.read(path, sha), record.id);
          if (!saved)
            throw new ApiError(
              503,
              "draft_unconfirmed",
              "O salvamento ainda não pôde ser confirmado.",
            );
          return saved;
        } catch (error) {
          if (!(error instanceof ApiError && error.code === "git_head_changed")) throw error;
        }
      }
      throw revisionConflict();
    },
    async history(id) {
      const path = filePath(id);
      const entries = await git.history(path, 30);
      const versions = await Promise.all(
        entries.map(async (entry) => {
          const draft = fromFile(await git.read(path, entry.sha), id);
          return draft ? { revision: draft.revision, updatedAt: draft.updatedAt } : null;
        }),
      );
      return versions.filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    },
    async version(id, revision) {
      const path = filePath(id);
      for (const entry of await git.history(path, 30)) {
        const file = await git.read(path, entry.sha);
        if (file?.sha === revision) return fromFile(file, id);
      }
      return null;
    },
  };
}
