import { expect, test, vi } from "vitest";
import { ApiError } from "../http";
import { marker, refreshPublication, submitCommit } from "./coordinator";
import { type JournalRecord, makeMemoryPublicationJournal, publicPublication } from "./journal";

const intent: JournalRecord = {
  id: "8f36fb03-27e9-4a68-826a-ea8e8d2f4faf",
  draftId: "7bfdb180-49ab-4ac4-8e31-5cc66a4e7b21",
  draftRevision: "before",
  action: "publish",
  status: "awaiting_deploy",
  path: "/pt-br/blog/teste",
  changes: [{ path: "content/blog/pt-br/teste.mdx", content: "Approved source" }],
  expectedBlobs: { "content/blog/pt-br/teste.mdx": null },
  expectedHead: "git-base",
  createdAt: "2026-12-19T00:00:00Z",
};

test("an unknown Git outcome is reconciled using the journaled commit marker without repeating the write", async () => {
  const journal = makeMemoryPublicationJournal();
  const git = {
    history: vi.fn().mockResolvedValue([]),
    commit: vi.fn().mockRejectedValue(new Error("timed out")),
  };
  const record = await submitCommit(git, journal, intent);
  expect(record.status).toBe("unavailable");
  expect(record.commitSha).toBeUndefined();
  git.history.mockResolvedValueOnce([
    { sha: "actual-sha", message: `Publish approved blog article\n\n${marker(intent.id)}` },
  ]);
  const synced = await refreshPublication(git, journal, record, async ({ commitSha }) =>
    commitSha === "actual-sha" ? "live" : "awaiting_deploy",
  );
  expect(synced.status).toBe("live");
  expect(git.commit).toHaveBeenCalledTimes(1);
  expect(publicPublication(synced)).not.toHaveProperty("changes");
  expect((await journal.latest(intent.draftId))?.commitSha).toBe("actual-sha");
});

test("rules rejecting a write never produce a deployment confirmation or a fallback write", async () => {
  const journal = makeMemoryPublicationJournal();
  const git = {
    history: vi.fn().mockResolvedValue([]),
    commit: vi.fn().mockRejectedValue(new ApiError(422, "git_write_rejected", "Blocked by rules")),
  };
  const record = await submitCommit(git, journal, intent);
  expect(record.status).toBe("failed_commit");
  const verify = vi.fn();
  expect(await refreshPublication(git, journal, record, verify)).toEqual(record);
  expect(verify).not.toHaveBeenCalled();
  expect(git.commit).toHaveBeenCalledWith(
    intent.expectedHead,
    intent.changes,
    expect.any(String),
    marker(intent.id),
  );
});
