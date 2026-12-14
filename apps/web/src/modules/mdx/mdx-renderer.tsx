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
    <div className="max-w-[68ch] space-y-5 text-[17px] leading-[1.76] text-ink-secondary">
      <MDXRemote
        source={source}
        components={{
          h2: ({ children }) => {
            const id = slugifyHeading(extractText(children));
            return (
              <h2
                id={id}
                className="mt-12 scroll-mt-24 border-t border-line-faint pt-8 text-2xl font-semibold tracking-[-0.025em] text-ink-primary first:mt-0 first:border-t-0 first:pt-0 sm:text-[26px]"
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
                className="mt-8 scroll-mt-24 text-xl font-semibold tracking-[-0.015em] text-ink-primary"
              >
                {children}
              </h3>
            );
          },
          p: ({ children }) => <p className="text-ink-secondary">{children}</p>,
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-ink-primary underline decoration-accent-ring underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-2.5 pl-6 marker:text-accent">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2.5 pl-6 marker:font-mono marker:text-sm marker:text-accent">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="text-ink-secondary">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-ink-primary">{children}</strong>
          ),
          code: ({ children }) => (
            <code className="rounded-[4px] border border-line-subtle bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-ink-primary">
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
            <blockquote className="rounded-r-[8px] border border-line-faint border-l-[3px] border-l-accent bg-surface px-5 py-4 text-base text-ink-primary">
              {children}
            </blockquote>
          ),
        }}
      />
    </div>
  );
}
