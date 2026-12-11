import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "error";

export interface BadgeProps {
  readonly tone?: BadgeTone;
  readonly children: ReactNode;
  readonly className?: string;
}

function getToneClasses(tone: BadgeTone): string {
  switch (tone) {
    case "neutral":
      return "border-line-subtle bg-surface text-ink-secondary";
    case "accent":
      return "border-accent-ring bg-accent-tint text-accent";
    case "success":
      return "border-status-ok/30 bg-status-ok/10 text-status-ok";
    case "warning":
      return "border-status-warn/30 bg-status-warn/10 text-status-warn";
    case "error":
      return "border-status-err/30 bg-status-err/10 text-status-err";
    default: {
      const exhaustive: never = tone;
      throw new Error(`Unhandled BadgeTone: ${String(exhaustive)}`);
    }
  }
}

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 font-mono text-xs tracking-wide ${getToneClasses(tone)} ${className}`}
    >
      {children}
    </span>
  );
}
