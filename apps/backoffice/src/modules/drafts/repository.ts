import { randomUUID } from "node:crypto";
import { ApiError } from "../http.ts";
import type {
  CreateDraftInput,
  Draft,
  DraftRecord,
  DraftVersion,
  UpdateDraftInput,
} from "./types.ts";

export interface DraftPersistence {
  list(): Promise<Draft[]>;
  read(id: string): Promise<Draft | null>;
  save(record: DraftRecord, expectedRevision: string | null): Promise<Draft>;
  history(id: string): Promise<DraftVersion[]>;
  version(id: string, revision: string): Promise<Draft | null>;
}

export function assertDraftId(id: string): void {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new ApiError(400, "invalid_id", "Identificador inválido.");
  }
}

export function revisionConflict(): ApiError {
  return new ApiError(
    409,
    "revision_conflict",
    "Este rascunho mudou em outro aparelho. Recarregue a última revisão antes de salvar novamente.",
  );
}

function draftNotFound(): ApiError {
  return new ApiError(404, "draft_not_found", "Rascunho não encontrado.");
}

export function makeMemoryDraftPersistence(seed: DraftRecord[] = []): DraftPersistence {
  const data = new Map<string, Draft[]>();
  for (const record of seed) {
    data.set(record.id, [{ ...structuredClone(record), revision: randomUUID() }]);
  }
  return {
    async list() {
      return structuredClone([...data.values()].flatMap((revisions) => revisions[0] ?? []));
    },
    async read(id) {
      return structuredClone(data.get(id)?.[0] ?? null);
    },
    async save(record, expectedRevision) {
      const entries = data.get(record.id) ?? [];
      if ((entries[0]?.revision ?? null) !== expectedRevision) throw revisionConflict();
      const draft = { ...structuredClone(record), revision: randomUUID() };
      data.set(record.id, [draft, ...entries]);
      return structuredClone(draft);
    },
    async history(id) {
      return (data.get(id) ?? []).map(({ revision, updatedAt }) => ({ revision, updatedAt }));
    },
    async version(id, revision) {
      return structuredClone(
        data.get(id)?.find((version) => version.revision === revision) ?? null,
      );
    },
  };
}

export function makeDraftRepository(
  persistence = makeMemoryDraftPersistence(),
  now = () => new Date(),
) {
  return {
    async list(): Promise<Draft[]> {
      return (await persistence.list()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async get(id: string): Promise<Draft | null> {
      assertDraftId(id);
      return persistence.read(id);
    },
    async create(input: CreateDraftInput): Promise<Draft> {
      return persistence.save(
        {
          id: randomUUID(),
          locale: input.locale,
          frontmatter: input.frontmatter ?? {},
          body: input.body ?? "",
          updatedAt: now().toISOString(),
        },
        null,
      );
    },
    async save(id: string, input: UpdateDraftInput): Promise<Draft> {
      assertDraftId(id);
      const current = await persistence.read(id);
      if (!current) throw draftNotFound();
      if (current.revision !== input.expectedRevision) throw revisionConflict();
      return persistence.save(
        {
          id,
          locale: current.locale,
          frontmatter: { ...current.frontmatter, ...input.frontmatter },
          body: input.body,
          updatedAt: now().toISOString(),
        },
        input.expectedRevision,
      );
    },
    async history(id: string): Promise<DraftVersion[]> {
      assertDraftId(id);
      if (!(await persistence.read(id))) throw draftNotFound();
      return persistence.history(id);
    },
    async getVersion(id: string, revision: string): Promise<Draft | null> {
      assertDraftId(id);
      return persistence.version(id, revision);
    },
    async restore(id: string, revision: string, expectedRevision: string): Promise<Draft> {
      assertDraftId(id);
      const candidate = await persistence.version(id, revision);
      if (!candidate) throw draftNotFound();
      return persistence.save(
        {
          id,
          locale: candidate.locale,
          frontmatter: candidate.frontmatter,
          body: candidate.body,
          updatedAt: now().toISOString(),
        },
        expectedRevision,
      );
    },
  };
}
