import type { GitChange } from "../github";
import { ApiError } from "../http";
import type { JournalRecord, PublicationJournal } from "./journal";
import type { DeploymentCheck } from "./vercel";

export interface PublishingWriter {
  commit(head: string, changes: GitChange[], headline: string, body?: string): Promise<string>;
  history(path?: string, limit?: number): Promise<Array<{ sha: string; message: string }>>;
}
export function marker(id: string): string {
  return `Portfolio-Operation: ${id}`;
}

async function findCommittedOperation(
  git: PublishingWriter,
  record: JournalRecord,
): Promise<string | undefined> {
  try {
    // Path-scoped history reaches past unrelated application commits.
    const path = record.changes[0]?.path;
    return (await git.history(path, 70)).find(({ message }) =>
      message.split(/\r?\n/).includes(marker(record.id)),
    )?.sha;
  } catch {
    return undefined;
  }
}

function withStatus(
  record: JournalRecord,
  status: JournalRecord["status"],
  error?: string,
): JournalRecord {
  const { error: _old, ...rest } = record;
  return { ...rest, status, ...(error ? { error } : {}) };
}

export async function submitCommit(
  git: PublishingWriter,
  journal: PublicationJournal,
  intent: JournalRecord,
): Promise<JournalRecord> {
  const record = await journal.reserve(intent);
  if (
    record.draftId !== intent.draftId ||
    record.draftRevision !== intent.draftRevision ||
    record.action !== intent.action ||
    JSON.stringify(record.expectedBlobs) !== JSON.stringify(intent.expectedBlobs)
  )
    throw new ApiError(
      409,
      "operation_mismatch",
      "Esse identificador já pertence a outra publicação.",
    );
  if (record.commitSha || record.status === "failed_commit") return record;
  let commitSha = await findCommittedOperation(git, record);
  if (!commitSha) {
    try {
      commitSha = await git.commit(
        record.expectedHead,
        record.changes,
        record.action === "publish" ? "Publish approved blog article" : "Unpublish blog article",
        marker(record.id),
      );
    } catch (error) {
      commitSha = await findCommittedOperation(git, record);
      if (!commitSha) {
        if (error instanceof ApiError && error.code === "git_head_changed") {
          // The same request could have won the CAS and raced this read. Leave it
          // unconfirmed: a later reconciliation looks for the exact operation marker.
          return journal.update(
            withStatus(
              record,
              "unavailable",
              "A confirmação do commit não está disponível. Reabra a publicação para verificar.",
            ),
          );
        }
        if (error instanceof ApiError && error.code === "git_write_rejected") {
          return journal.update(withStatus(record, "failed_commit", error.message));
        }
        return journal.update(
          withStatus(
            record,
            "unavailable",
            "Ainda não foi possível confirmar a gravação no GitHub.",
          ),
        );
      }
    }
  }
  return journal.update({ ...withStatus(record, "awaiting_deploy"), commitSha });
}

export async function refreshPublication(
  git: PublishingWriter,
  journal: PublicationJournal,
  previous: JournalRecord,
  check: (record: JournalRecord & { commitSha: string }) => Promise<DeploymentCheck>,
): Promise<JournalRecord> {
  if (previous.status === "live" || previous.status === "failed_commit") return previous;
  const commitSha = previous.commitSha ?? (await findCommittedOperation(git, previous));
  if (!commitSha)
    return withStatus(
      previous,
      "unavailable",
      "O GitHub ainda não confirmou o commit desta publicação.",
    );
  const record = { ...previous, commitSha };
  const status = await check(record);
  return journal.update(
    withStatus(
      record,
      status,
      status === "unavailable" ? "Não foi possível consultar a Vercel." : undefined,
    ),
  );
}
