"use client";

import {
  type MetricsSnapshot,
  type MetricTargetType,
  REACTION_TYPES,
  type ReactionType,
} from "@portfolio/platform/types";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/modules/i18n";

export interface EngagementBarProps {
  readonly type: MetricTargetType;
  readonly slug: string;
  readonly copy: Dictionary["engagement"];
}

function getReactionLabel(reaction: ReactionType, copy: Dictionary["engagement"]): string {
  switch (reaction) {
    case "insightful":
      return copy.reactions.insightful;
    case "solid_arch":
      return copy.reactions.solid_arch;
    case "useful":
      return copy.reactions.useful;
    default: {
      const exhaustive: never = reaction;
      throw new Error(`Unhandled ReactionType: ${String(exhaustive)}`);
    }
  }
}

export function EngagementBar({ type, slug, copy }: EngagementBarProps) {
  const [snapshot, setSnapshot] = useState<MetricsSnapshot | null>(null);
  const [failed, setFailed] = useState(false);
  const [pendingReaction, setPendingReaction] = useState<ReactionType | null>(null);
  const [reacted, setReacted] = useState<Partial<Record<ReactionType, boolean>>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function recordViewAndLoad() {
      try {
        const res = await fetch(`/api/metrics/${type}/${encodeURIComponent(slug)}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "view" }),
          signal: controller.signal,
        });
        if (!res.ok) {
          setFailed(true);
          return;
        }
        const data = (await res.json()) as MetricsSnapshot;
        setSnapshot(data);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setFailed(true);
      }
    }

    void recordViewAndLoad();

    return () => {
      controller.abort();
    };
  }, [type, slug]);

  if (failed || !snapshot || !snapshot.available) {
    return null;
  }

  const handleReaction = async (reaction: ReactionType) => {
    if (pendingReaction !== null || reacted[reaction]) {
      return;
    }
    setPendingReaction(reaction);
    try {
      const res = await fetch(`/api/metrics/${type}/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "react", reaction }),
      });
      if (!res.ok) {
        return;
      }
      const next = (await res.json()) as MetricsSnapshot;
      setSnapshot(next);
      setReacted((prev) => ({ ...prev, [reaction]: true }));
    } catch {
      // Degrade silently on transient network failures.
    } finally {
      setPendingReaction(null);
    }
  };

  const viewsLabel = snapshot.views === 1 ? copy.viewsSingular : copy.viewsPlural;

  return (
    <section
      aria-label={copy.sectionAriaLabel}
      data-testid="engagement-bar"
      className="mt-16 rounded-[8px] border border-line-faint bg-surface px-6 py-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-tertiary">
          <span data-testid="engagement-views" className="tabular-nums">
            <span className="font-medium text-ink-primary">{snapshot.views}</span> {viewsLabel}
          </span>
          {snapshot.latencyP50Ms !== null ? (
            <span
              data-testid="engagement-latency"
              className="inline-flex items-center rounded-full border border-line-subtle px-2.5 py-0.5 text-[11px] tabular-nums text-ink-tertiary"
            >
              {copy.latencyPrefix} {snapshot.latencyP50Ms}ms
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {REACTION_TYPES.map((reaction) => {
            const count = snapshot.reactions[reaction];
            const isReacted = Boolean(reacted[reaction]);
            const isPending = pendingReaction === reaction;
            const label = getReactionLabel(reaction, copy);

            return (
              <button
                key={reaction}
                type="button"
                disabled={pendingReaction !== null || isReacted}
                aria-pressed={isReacted}
                data-testid={`reaction-${reaction}`}
                onClick={() => void handleReaction(reaction)}
                className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 font-mono text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${
                  pendingReaction !== null ? "disabled:opacity-60" : "disabled:cursor-default"
                } ${
                  isReacted
                    ? "border-accent-ring bg-accent-tint text-accent"
                    : "border-line-subtle bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink-primary"
                }`}
              >
                <span>{label}</span>
                <span
                  data-testid={`reaction-count-${reaction}`}
                  className="tabular-nums text-ink-tertiary"
                >
                  {isPending ? "…" : count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
