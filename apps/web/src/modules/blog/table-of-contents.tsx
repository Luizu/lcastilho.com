"use client";

import type { HeadingEntry } from "@portfolio/content/client";
import { useEffect, useState } from "react";

export interface TableOfContentsProps {
  readonly headings: readonly HeadingEntry[];
  readonly title: string;
}

export function TableOfContents({ headings, title }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topVisible = visible[0];
        if (topVisible?.target.id) {
          setActiveId(topVisible.target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={title}
      data-testid="table-of-contents"
      className="border-l border-line-faint pl-4"
    >
      <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-tertiary">
        {title}
      </p>
      <ul className="space-y-2.5 text-[13.5px]">
        {headings.map((heading) => {
          const isActive = activeId === heading.id;
          return (
            <li key={heading.id} className={heading.level === 3 ? "pl-3" : ""}>
              <a
                href={`#${heading.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(heading.id)}
                className={`relative block leading-snug transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${
                  isActive
                    ? "font-medium text-accent before:absolute before:top-0.5 before:bottom-0.5 before:-left-[17px] before:w-[2px] before:bg-accent"
                    : "text-ink-tertiary hover:text-ink-primary"
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
