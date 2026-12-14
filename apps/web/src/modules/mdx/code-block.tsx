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
    <div className="my-7 overflow-hidden rounded-[8px] border border-line-subtle bg-recessed">
      <div className="flex items-center justify-between border-b border-line-faint bg-surface px-4 py-2.5">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-tertiary">
          {resolvedLang}
        </span>
        <CopyCodeButton code={trimmed} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      <div
        className="shiki-container overflow-x-auto p-5 font-mono text-[13.5px] leading-[1.65]"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki static syntax-highlighted HTML from versioned MDX
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
