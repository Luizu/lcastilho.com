export type DraftLocale = "en" | "pt-br";
export type DraftFrontmatter = Record<string, unknown> & {
  title?: string;
  summary?: string;
  slug?: string;
  translationKey?: string;
  tags?: string[];
  publishedAt?: string;
  updatedAt?: string;
};
export interface Draft {
  id: string;
  locale: DraftLocale;
  body: string;
  frontmatter: DraftFrontmatter;
  revision: string;
  updatedAt: string;
}
export type DraftRecord = Omit<Draft, "revision">;
export interface CreateDraftInput {
  locale: DraftLocale;
  frontmatter?: DraftFrontmatter;
  body?: string;
}
export interface UpdateDraftInput {
  expectedRevision: string;
  frontmatter: DraftFrontmatter;
  body: string;
}
export interface DraftVersion {
  revision: string;
  updatedAt: string;
}
