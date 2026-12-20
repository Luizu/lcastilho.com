import { assertAdminActor } from "../auth/access";
import { configuredGitHubRepositories } from "../github";
import { makeGitHubDraftPersistence } from "./github-persistence";
import { makeDraftRepository, makeMemoryDraftPersistence } from "./repository";
import type { CreateDraftInput, DraftRecord, UpdateDraftInput } from "./types";

const SEEDS: DraftRecord[] = [
  {
    id: "7bfdb180-49ab-4ac4-8e31-5cc66a4e7b21",
    locale: "pt-br",
    frontmatter: {
      title: "Quando repetir não pode duplicar",
      slug: "quando-repetir-nao-pode-duplicar",
      translationKey: "retry-safe-workflows",
      summary: "O que muda quando uma operação precisa funcionar mesmo depois de um timeout.",
      tags: ["Backend", "Sistemas distribuídos"],
      publishedAt: "2026-12-19",
    },
    body: "## O problema começa no retry\n\nSe a expedição foi aceita pelo fornecedor, mas a resposta não chegou, o botão de tentar novamente precisa continuar seguro. A primeira decisão é separar *tentar de novo* de *criar de novo*.\n\n## O que eu testaria\n\n- Duas chamadas para a mesma operação.\n- Um timeout depois do aceite.\n- A rastreabilidade de cada transição.\n",
    updatedAt: "2026-12-19T21:34:00.000Z",
  },
  {
    id: "25853a34-7ce1-4114-b8c7-d8d03bed8881",
    locale: "en",
    frontmatter: {
      title: "What makes a workflow safe to retry?",
      slug: "safe-to-retry",
      translationKey: "retry-safe-workflows",
      summary: "What happens when the work succeeds but the response never arrives.",
      tags: ["Backend"],
      publishedAt: "2026-12-19",
    },
    body: "# What makes a workflow safe to retry?\n\nStart by defining what makes two attempts the same operation.\n",
    updatedAt: "2026-12-19T20:22:00.000Z",
  },
];
const demoRuntime = globalThis as typeof globalThis & {
  portfolioBackofficeDrafts?: ReturnType<typeof makeDraftRepository>;
};

async function repository() {
  const actor = await assertAdminActor();
  if (actor.demo) {
    demoRuntime.portfolioBackofficeDrafts ??= makeDraftRepository(
      makeMemoryDraftPersistence(SEEDS),
    );
    return demoRuntime.portfolioBackofficeDrafts;
  }
  return makeDraftRepository(makeGitHubDraftPersistence(configuredGitHubRepositories().drafts));
}

export async function listDrafts() {
  return (await repository()).list();
}
export async function getDraft(id: string) {
  return (await repository()).get(id);
}
export async function createDraft(input: CreateDraftInput) {
  return (await repository()).create(input);
}
export async function saveDraft(id: string, input: UpdateDraftInput) {
  return (await repository()).save(id, input);
}
export async function getDraftHistory(id: string) {
  return (await repository()).history(id);
}
export async function getDraftVersion(id: string, revision: string) {
  return (await repository()).getVersion(id, revision);
}
export async function restoreDraft(id: string, revision: string, expectedRevision: string) {
  return (await repository()).restore(id, revision, expectedRevision);
}
