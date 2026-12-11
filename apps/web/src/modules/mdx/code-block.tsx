import { codeToHtml } from "shiki";
import { CopyCodeButton } from "./copy-code-button";

export interface CodeBlockProps {
  readonly code: string;
  readonly lang?: string | undefined;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
}

const SHIKI_THEMES = {
  dark: "github-dark-default",
  light: "github-light-default",
} as const;

export async function CodeBlock({ code, lang = "ts", copyLabel, copiedLabel }: CodeBlockProps) {
  const trimmed = code.trimEnd();
  const resolvedLang = lang.trim() || "text";
  let html: string;

  try {
    html = await codeToHtml(trimmed, {
      lang: resolvedLang,
      themes: SHIKI_THEMES,
      defaultColor: false,
    });
  } catch {
    html = await codeToHtml(trimmed, {
      lang: "text",
      themes: SHIKI_THEMES,
      defaultColor: false,
    });
  }

  return (
    <div className="my-6 overflow-hidden rounded-[4px] border border-line-subtle bg-surface">
      <div className="flex items-center justify-between border-b border-line-subtle px-4 py-2">
        <span className="font-mono text-xs uppercase tracking-wider text-ink-tertiary">
          {resolvedLang}
        </span>
        <CopyCodeButton code={trimmed} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      <div
        className="shiki-container overflow-x-auto p-4 font-mono text-sm leading-relaxed"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki static syntax-highlighted HTML from versioned MDX
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
