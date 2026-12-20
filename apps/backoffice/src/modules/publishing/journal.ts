import { assertDraftId } from "../drafts/repository";
import type { GitChange, GitHubRepository } from "../github";
import { ApiError } from "../http";
import type { PublicationAction } from "./plan";

export type PublicationStatus =
  | "awaiting_deploy"
  | "unavailable"
  | "failed_commit"
  | "failed_deploy"
  | "live";

export interface Publication {
  id: string;
  draftId: string;
  action: PublicationAction;
  status: PublicationStatus;
  path: string;
  commitSha?: string;
  error?: string;
  createdAt: string;
}

export interface JournalRecord extends Publication {
  draftRevision: string;
  expectedHead: string;
  expectedBlobs: Record<string, string | null>;
  changes: GitChange[];
}
export interface PublicationJournal {
  get(id: string): Promise<JournalRecord | null>;
  latest(draftId: string): Promise<JournalRecord | null>;
  reserve(record: JournalRecord): Promise<JournalRecord>;
  update(record: JournalRecord): Promise<JournalRecord>;
}
export function publicPublication({
  id,
  draftId,
  action,
  status,
  path,
  commitSha,
  error,
  createdAt,
}: JournalRecord): Publication {
  return {
    id,
    draftId,
    action,
    status,
    path,
    createdAt,
    ...(commitSha ? { commitSha } : {}),
    ...(error ? { error } : {}),
  };
}

function operationPath(id: string) {
  assertDraftId(id);
  return `publications/${id}.json`;
}
function indexPath(draftId: string) {
  assertDraftId(draftId);
  return `publication-latest/${draftId}.json`;
}

function decodeJournal(input: string): JournalRecord {
  try {
    return JSON.parse(input) as JournalRecord;
  } catch {
    throw new ApiError(503, "journal_unavailable", "O diário de publicação está indisponível.");
  }
}

export function makeGitHubPublicationJournal(git: GitHubRepository): PublicationJournal {
  async function write(record: JournalRecord, isReservation: boolean) {
    const path = operationPath(record.id);
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const head = await git.head();
      const file = await git.read(path, head);
      const existing = file ? decodeJournal(file.content) : null;
      if (isReservation && existing) return existing;
      if (!isReservation && !existing)
        throw new ApiError(409, "journal_missing", "O registro da publicação não está disponível.");
      // Never let a response from an older concurrent attempt erase a confirmed commit/deployment.
      if (existing?.status === "live" || (existing?.commitSha && !record.commitSha))
        return existing;
      if (
        existing &&
        existing.status === record.status &&
        existing.commitSha === record.commitSha &&
        existing.error === record.error
      )
        return existing;
      const changes: GitChange[] = [{ path, content: `${JSON.stringify(record, null, 2)}\n` }];
      if (isReservation)
        changes.push({
          path: indexPath(record.draftId),
          content: `${JSON.stringify(record.id)}\n`,
        });
      try {
        await git.commit(
          head,
          changes,
          isReservation ? "Record publication intent" : "Update publication confirmation",
        );
        return record;
      } catch (error) {
        if (!(error instanceof ApiError && error.code === "git_head_changed")) throw error;
      }
    }
    throw new ApiError(
      409,
      "journal_conflict",
      "O diário de publicação mudou. Atualize o painel e tente novamente.",
    );
  }
  return {
    async get(id) {
      const file = await git.read(operationPath(id));
      return file ? decodeJournal(file.content) : null;
    },
    async latest(draftId) {
      const head = await git.head();
      const pointer = await git.read(indexPath(draftId), head);
      if (!pointer) return null;
      const file = await git.read(operationPath(JSON.parse(pointer.content) as string), head);
      return file ? decodeJournal(file.content) : null;
    },
    reserve(record) {
      return write(record, true);
    },
    update(record) {
      return write(record, false);
    },
  };
}

export function makeMemoryPublicationJournal(): PublicationJournal {
  const records = new Map<string, JournalRecord>();
  const latest = new Map<string, string>();
  return {
    async get(id) {
      return records.get(id) ?? null;
    },
    async latest(draftId) {
      return records.get(latest.get(draftId) ?? "") ?? null;
    },
    async reserve(record) {
      const existing = records.get(record.id);
      if (existing) return existing;
      records.set(record.id, record);
      latest.set(record.draftId, record.id);
      return record;
    },
    async update(record) {
      const existing = records.get(record.id);
      if (existing?.status === "live" || (existing?.commitSha && !record.commitSha))
        return existing;
      records.set(record.id, record);
      return record;
    },
  };
}
