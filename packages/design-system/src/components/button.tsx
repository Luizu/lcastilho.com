import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly children: ReactNode;
}

function getVariantClasses(variant: ButtonVariant): string {
  switch (variant) {
    case "primary":
      return "bg-accent text-ink-inverse border-accent hover:bg-accent-strong";
    case "secondary":
      return "bg-surface text-ink-primary border-line-subtle hover:border-line-strong hover:bg-elevated";
    case "ghost":
      return "bg-transparent text-ink-secondary border-transparent hover:text-ink-primary hover:bg-surface";
    default: {
      const exhaustive: never = variant;
      throw new Error(`Unhandled ButtonVariant: ${String(exhaustive)}`);
    }
  }
}

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] border px-4 py-2 text-sm font-medium transition-colors duration-[var(--duration-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${getVariantClasses(variant)} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
