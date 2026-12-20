import { fromMarkdown } from "mdast-util-from-markdown";
import { supported } from "../editor/markdown.ts";

type Part = { s: number; e: number; value: string };
export async function translateBody(
  source: string,
  translate: (parts: string[]) => Promise<string[]>,
) {
  if (!supported(source))
    throw new Error("Use a tradução manual para conteúdo com marcação especial.");
  const tree = fromMarkdown(source);
  const parts: Part[] = [];
  function collect(node: {
    type: string;
    value?: string;
    children?: readonly unknown[];
    position?:
      | { start: { offset?: number | undefined }; end: { offset?: number | undefined } }
      | undefined;
  }) {
    if (node.type === "text" && node.value?.trim()) {
      const s = node.position?.start.offset,
        e = node.position?.end.offset;
      if (s === undefined || e === undefined) throw new Error("Trecho não identificado.");
      parts.push({ s, e, value: node.value });
    }
    for (const c of node.children ?? []) collect(c as typeof node);
  }
  collect(tree);
  if (!parts.length) return source;
  const values = await translate(parts.map((p) => p.value.trim()));
  if (!Array.isArray(values) || values.length !== parts.length)
    throw new Error("Resposta incompleta do provedor.");
  let out = source;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]!,
      v = values[i];
    if (typeof v !== "string" || !v.trim() || /[\r\n{}]/.test(v))
      throw new Error("A sugestão alterou a estrutura.");
    const literal = v.trim().replace(/[\\`*_{}[\]<>#!|~]/g, "\\$&");
    out =
      out.slice(0, p.s) +
      (p.value.match(/^\s*/)?.[0] ?? "") +
      literal +
      (p.value.match(/\s*$/)?.[0] ?? "") +
      out.slice(p.e);
  }
  const shape = (s: string) =>
    JSON.stringify(fromMarkdown(s), (k, v) =>
      k === "position" ? undefined : k === "value" && typeof v === "string" ? "#" : v,
    );
  if (!supported(out) || shape(source) !== shape(out))
    throw new Error("A estrutura do Markdown mudou. Use a tradução manual.");
  return out;
}
