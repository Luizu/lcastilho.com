import { z } from "zod";
import { ApiError } from "../http";
import type { DraftFrontmatter, DraftRecord } from "./types";

const locale = z.enum(["en", "pt-br"]);
const body = z.string().max(128 * 1024);
const isoDate = z.iso.datetime();
const draftFrontmatter = z
  .looseObject({
    title: z.string().max(250).optional(),
    summary: z.string().max(1000).optional(),
    slug: z.string().max(160).optional(),
    translationKey: z.string().max(160).optional(),
    tags: z.array(z.string().max(100)).max(24).optional(),
    publishedAt: z.string().max(10).optional(),
    updatedAt: z.string().max(10).optional(),
  })
  .refine((data) => JSON.stringify(data).length <= 16000, "Metadados muito grandes.");
const revision = z.string().regex(/^[0-9a-f-]{30,64}$/i);
export const createDraftSchema = z.object({
  locale,
  body: body.optional(),
  frontmatter: draftFrontmatter.optional(),
});
export const updateDraftSchema = z.object({
  expectedRevision: revision,
  body,
  frontmatter: draftFrontmatter,
});
export const restoreDraftSchema = z.object({ revision, expectedRevision: revision });
const record = z.object({
  id: z.uuid(),
  locale,
  body,
  frontmatter: draftFrontmatter,
  updatedAt: isoDate,
});

export function parseDraftRecord(value: unknown): DraftRecord {
  const parsed = record.safeParse(value);
  if (!parsed.success)
    throw new ApiError(503, "draft_invalid", "O armazenamento retornou um rascunho inválido.");
  // Explicit undefined from Zod is not present in JSON storage.
  return { ...parsed.data, frontmatter: parsed.data.frontmatter as DraftFrontmatter };
}

export function parseInput<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const parsed = schema.safeParse(value);
  if (!parsed.success)
    throw new ApiError(400, "invalid_input", "Revise os dados informados no formulário.");
  return parsed.data;
}
