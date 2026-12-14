import type { ExperienceEntry } from "./timeline-data";

export interface CareerGitTimelineProps {
  readonly entries: readonly ExperienceEntry[];
  readonly variant: "compact" | "full";
}

export function CareerGitTimeline({ entries, variant }: CareerGitTimelineProps) {
  return (
    <div className="flex flex-col">
      {entries.map((entry, idx) => {
        const isLast = idx === entries.length - 1;
        const visibleHighlights =
          variant === "full" ? entry.highlights : entry.highlights.slice(0, 2);

        return (
          <div
            key={`${entry.company}-${entry.period}`}
            className="grid grid-cols-[24px_minmax(0,1fr)] gap-3.5 py-7 md:grid-cols-[180px_32px_minmax(0,1fr)] md:gap-5"
          >
            <div className="hidden pt-1 text-right font-mono text-xs text-ink-tertiary md:block">
              {entry.period}
            </div>

            <div className="relative flex flex-col items-center">
              <span
                aria-hidden="true"
                className={`relative z-10 mt-1.5 h-3 w-3 rounded-full border-2 ${
                  entry.isHead
                    ? "border-accent bg-accent shadow-[0_0_0_5px_var(--color-accent-muted)]"
                    : "border-line-strong bg-canvas"
                }`}
              />
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute top-[22px] -bottom-7 w-px bg-line-subtle"
                />
              ) : null}
            </div>

            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-tertiary">
                <span>{entry.commitHash}</span>
                {entry.isHead ? (
                  <span className="rounded-full bg-accent-tint px-2 py-0.5 font-medium text-accent">
                    HEAD
                  </span>
                ) : null}
                <span>{entry.location}</span>
                <span className="md:hidden">· {entry.period}</span>
              </div>

              <div>
                <h3 className="text-xl font-semibold tracking-[-0.015em] text-ink-primary">
                  {entry.company}
                  {entry.client ? (
                    <span className="text-base font-normal text-ink-tertiary">
                      {" "}
                      · {entry.client}
                    </span>
                  ) : null}
                </h3>
                <p className="text-sm font-medium text-ink-secondary">{entry.role}</p>
              </div>

              {variant === "full" ? (
                <p className="max-w-[66ch] text-sm leading-relaxed text-ink-secondary">
                  {entry.summary}
                </p>
              ) : null}

              <ul className="max-w-[66ch] space-y-2 text-sm leading-relaxed text-ink-secondary">
                {visibleHighlights.map((highlight) => (
                  <li key={highlight} className="relative pl-4">
                    <span
                      aria-hidden="true"
                      className="absolute left-0 font-mono font-semibold text-accent"
                    >
                      +
                    </span>
                    {highlight}
                  </li>
                ))}
              </ul>

              {entry.stack.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {entry.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-line-faint bg-surface px-2.5 py-0.5 font-mono text-[11.5px] text-ink-tertiary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
