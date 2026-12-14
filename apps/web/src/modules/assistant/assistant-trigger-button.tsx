"use client";

import { dispatchOpenAssistant } from "./events";

export interface AssistantTriggerButtonProps {
  readonly label: string;
  readonly className?: string | undefined;
  readonly testId?: string | undefined;
  readonly initialInput?: string | undefined;
}

export function AssistantTriggerButton({
  label,
  className,
  testId = "open-assistant-button",
  initialInput,
}: AssistantTriggerButtonProps) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={() => dispatchOpenAssistant(initialInput ? { initialInput } : undefined)}
      className={
        className ??
        "inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent transition-colors duration-150 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      }
    >
      {label}
    </button>
  );
}
