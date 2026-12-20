import { fromMarkdown } from "mdast-util-from-markdown";
import { defaultMarkdownParser, defaultMarkdownSerializer } from "prosemirror-markdown";
import type { Node as PMNode } from "prosemirror-model";

export function safeUrl(url: string, image = false) {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: URL controls must be rejected.
  if (!url || /[\u0000-\u0020\\]/.test(url) || url.startsWith("//")) return false;
  return (
    !/^[a-z][a-z0-9+.-]*:/i.test(url) ||
    /^https?:\/\//i.test(url) ||
    (!image && /^mailto:/i.test(url))
  );
}
export function outline(source: string) {
  return JSON.stringify(fromMarkdown(source), (key, value) =>
    key === "position" ? undefined : value,
  );
}
export function supported(source: string) {
  const ast = fromMarkdown(source);
  function visit(n: {
    type: string;
    value?: string;
    url?: string;
    children?: readonly unknown[];
  }): boolean {
    if (["html", "definition", "linkReference", "imageReference", "yaml", "toml"].includes(n.type))
      return false;
    if (n.url && !safeUrl(n.url, n.type === "image")) return false;
    if (
      n.type === "text" &&
      /[{}]|(?:^|\n)\s*(?:export\s|import\s|\[.\]\s)|\|\s*:?-{2,}/m.test(n.value ?? "")
    )
      return false;
    return !n.children || n.children.every((c) => visit(c as typeof n));
  }
  return visit(ast);
}
export function openVisual(source: string) {
  try {
    if (!supported(source)) return null;
    const doc = defaultMarkdownParser.parse(source);
    return outline(source) === outline(saveVisual(doc)) ? doc : null;
  } catch {
    return null;
  }
}
export function saveVisual(doc: PMNode) {
  return defaultMarkdownSerializer.serialize(doc);
}
