import type { ReactNode } from "react";

export interface CardProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-[4px] border border-line-subtle bg-surface p-6 transition-colors duration-[var(--duration-base)] motion-reduce:transition-none ${className}`}
    >
      {children}
    </div>
  );
}
