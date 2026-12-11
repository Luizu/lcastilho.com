import type { HeadingEntry } from "@portfolio/content";

export interface TableOfContentsProps {
  readonly headings: readonly HeadingEntry[];
  readonly title: string;
}

export function TableOfContents({ headings, title }: TableOfContentsProps) {
  if (headings.length === 0) {
    return null;
  }

  return (
    <aside aria-label={title} data-testid="table-of-contents" className="hidden lg:block">
      <div className="sticky top-24 space-y-3 border-l border-line-subtle pl-4">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-tertiary">
          {title}
        </p>
        <ul className="space-y-2 text-sm">
          {headings.map((heading) => (
            <li key={heading.id} className={heading.level === 3 ? "pl-3" : ""}>
              <a
                href={`#${heading.id}`}
                className="block leading-snug text-ink-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
