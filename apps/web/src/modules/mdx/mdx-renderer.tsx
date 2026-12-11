import { slugifyHeading } from "@portfolio/content";
import { MDXRemote } from "next-mdx-remote/rsc";
import { isValidElement, type ReactNode } from "react";
import { CodeBlock } from "./code-block";

export function extractText(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(extractText).join("");
  if (isValidElement<{ children?: ReactNode }>(children)) {
    return extractText(children.props.children);
  }
  return "";
}

export function extractCodeLanguage(className?: string): string {
  const match = /language-([^\s]+)/.exec(className ?? "");
  return match?.[1] ?? "text";
}

interface MdxRendererProps {
  readonly source: string;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
}

export function MdxRenderer({ source, copyLabel, copiedLabel }: MdxRendererProps) {
  return (
    <div className="max-w-[68ch] space-y-5 text-base leading-[1.72] text-ink-secondary">
      <MDXRemote
        source={source}
        components={{
          h2: ({ children }) => {
            const id = slugifyHeading(extractText(children));
            return (
              <h2
                id={id}
                className="mt-10 scroll-mt-24 border-t border-line-subtle pt-6 text-2xl font-semibold tracking-tight text-ink-primary"
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = slugifyHeading(extractText(children));
            return (
              <h3
                id={id}
                className="mt-6 scroll-mt-24 text-xl font-semibold tracking-tight text-ink-primary"
              >
                {children}
              </h3>
            );
          },
          p: ({ children }) => <p className="text-ink-secondary">{children}</p>,
          ul: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
          li: ({ children }) => <li className="text-ink-secondary">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-ink-primary">{children}</strong>
          ),
          code: ({ children }) => (
            <code className="rounded-[2px] border border-line-subtle bg-elevated px-1.5 py-0.5 font-mono text-[0.875em] text-ink-primary">
              {children}
            </code>
          ),
          pre: ({ children }) => {
            const child = isValidElement<{ children?: ReactNode; className?: string }>(children)
              ? children
              : undefined;
            const rawCode = typeof child?.props.children === "string" ? child.props.children : "";
            const lang = extractCodeLanguage(child?.props.className);
            return (
              <CodeBlock
                code={rawCode}
                lang={lang}
                copyLabel={copyLabel}
                copiedLabel={copiedLabel}
              />
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-accent pl-4 text-ink-primary">
              {children}
            </blockquote>
          ),
        }}
      />
    </div>
  );
}
