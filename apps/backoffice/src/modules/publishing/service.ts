import { z } from "zod";
import { assertAdminActor } from "../auth/access";
import { assertDraftId } from "../drafts/repository";
import { getDraft } from "../drafts/service";
import type { Draft } from "../drafts/types";
import { configuredGitHubRepositories, type GitFile, type GitHubRepository } from "../github";
import { ApiError } from "../http";
import { refreshPublication, submitCommit } from "./coordinator";
import {
  type JournalRecord,
  makeGitHubPublicationJournal,
  makeMemoryPublicationJournal,
  publicPublication,
} from "./journal";
import { makePublicationPlan, publicationPreview } from "./plan";
import { checkProductionStatus, getVercelConfig } from "./vercel";

export const publicationInput = z.object({
  draftId: z.uuid(),
  operationId: z.uuid(),
  revision: z.string().regex(/^[0-9a-f-]{30,64}$/i),
  action: z.enum(["publish", "unpublish"]),
  expectedBlobs: z.record(
    z.string(),
    z
      .string()
      .regex(/^[a-f0-9]{40}$/i)
      .nullable(),
  ),
});
type PublicationInput = z.infer<typeof publicationInput>;
const demo = globalThis as typeof globalThis & {
  portfolioBackofficeJournal?: ReturnType<typeof makeMemoryPublicationJournal>;
  portfolioBackofficePublicFiles?: Map<string, GitFile>;
};

async function runtime() {
  const actor = await assertAdminActor();
  if (actor.demo) {
    demo.portfolioBackofficeJournal ??= makeMemoryPublicationJournal();
    demo.portfolioBackofficePublicFiles ??= new Map<string, GitFile>();
    return {
      journal: demo.portfolioBackofficeJournal,
      demoFiles: demo.portfolioBackofficePublicFiles,
    } as const;
  }
  const { drafts, publicBlog } = configuredGitHubRepositories();
  return { journal: makeGitHubPublicationJournal(drafts), publicBlog } as const;
}

async function readPublicSnapshot(git: GitHubRepository) {
  const head = await git.head();
  const directories = await Promise.all([
    git.directory("content/blog/en", head),
    git.directory("content/blog/pt-br", head),
  ]);
  const entries = directories.flat().filter(({ path }) => /\.mdx$/.test(path));
  const files: GitFile[] = [];
  for (let i = 0; i < entries.length; i += 8) {
    const batch = await Promise.all(
      entries.slice(i, i + 8).map(({ path }) => git.read(path, head)),
    );
    if (batch.some((entry) => !entry))
      throw new ApiError(
        503,
        "public_content_unavailable",
        "Não foi possível verificar o conteúdo publicado.",
      );
    files.push(...batch.filter((entry): entry is GitFile => Boolean(entry)));
  }
  return { head, files };
}

async function requiredDraft(id: string): Promise<Draft> {
  const draft = await getDraft(id);
  if (!draft) throw new ApiError(404, "draft_not_found", "Rascunho não encontrado.");
  return draft;
}

export async function getLatestPublication(draftId: string) {
  const { journal } = await runtime();
  const latest = await journal.latest(draftId);
  return latest ? publicPublication(latest) : null;
}

export async function previewPublication(draftId: string) {
  const draft = await requiredDraft(draftId);
  const env = await runtime();
  const files = env.demoFiles
    ? [...env.demoFiles.values()]
    : (await readPublicSnapshot(env.publicBlog)).files;
  const latest = await env.journal.latest(draftId);
  return {
    ...publicationPreview(draft, files),
    latestPublication: latest ? publicPublication(latest) : null,
  };
}

function requestMatchesRecord(input: PublicationInput, record: JournalRecord) {
  const expected = Object.entries(input.expectedBlobs).sort(([a], [b]) => a.localeCompare(b));
  const recorded = Object.entries(record.expectedBlobs).sort(([a], [b]) => a.localeCompare(b));
  return (
    record.draftId === input.draftId &&
    record.draftRevision === input.revision &&
    record.action === input.action &&
    JSON.stringify(expected) === JSON.stringify(recorded)
  );
}

export async function publish(input: PublicationInput) {
  const env = await runtime();
  const existing = await env.journal.get(input.operationId);
  if (existing) {
    if (!requestMatchesRecord(input, existing))
      throw new ApiError(
        409,
        "operation_mismatch",
        "Esse identificador já pertence a outra publicação.",
      );
    if (env.demoFiles || existing.commitSha || existing.status === "failed_commit")
      return publicPublication(existing);
    // Explicit retry uses the same private plan and old tree precondition, not a silently updated draft/HEAD.
    return publicPublication(await submitCommit(env.publicBlog, env.journal, existing));
  }
  const draft = await requiredDraft(input.draftId);
  if (draft.revision !== input.revision)
    throw new ApiError(
      409,
      "revision_conflict",
      "O rascunho mudou. Confira a versão antes de publicar.",
    );
  const snapshot = env.demoFiles
    ? { head: "", files: [...env.demoFiles.values()] }
    : await readPublicSnapshot(env.publicBlog);
  const plan = makePublicationPlan(input.action, draft, snapshot.files, input.expectedBlobs);
  const record: JournalRecord = {
    id: input.operationId,
    draftId: input.draftId,
    draftRevision: input.revision,
    action: input.action,
    expectedHead: snapshot.head,
    expectedBlobs: input.expectedBlobs,
    changes: plan.changes,
    status: "awaiting_deploy",
    path: plan.path,
    createdAt: new Date().toISOString(),
  };
  if (env.demoFiles) {
    const reserved = await env.journal.reserve(record);
    if (!requestMatchesRecord(input, reserved))
      throw new ApiError(
        409,
        "operation_mismatch",
        "Esse identificador já pertence a outra publicação.",
      );
    if (reserved.status === "live") return publicPublication(reserved);
    for (const { path, content } of plan.changes) {
      if (content === null) env.demoFiles.delete(path);
      else
        env.demoFiles.set(path, {
          path,
          content,
          sha: input.operationId.replaceAll("-", "").padEnd(40, "0"),
        });
    }
    return publicPublication(await env.journal.update({ ...reserved, status: "live" }));
  }
  return publicPublication(await submitCommit(env.publicBlog, env.journal, record));
}

export async function publicationStatus(id: string) {
  assertDraftId(id);
  const env = await runtime();
  const record = await env.journal.get(id);
  if (!record) throw new ApiError(404, "publication_not_found", "Publicação não encontrada.");
  if (env.demoFiles) return publicPublication(record);
  return publicPublication(
    await refreshPublication(env.publicBlog, env.journal, record, async (committed) => {
      try {
        return await checkProductionStatus(getVercelConfig(), {
          commit: committed.commitSha,
          path: committed.path,
          action: committed.action,
        });
      } catch {
        return "unavailable";
      }
    }),
  );
}
