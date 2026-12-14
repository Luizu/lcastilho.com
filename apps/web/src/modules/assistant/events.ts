export const OPEN_ASSISTANT_EVENT = "lc:open-assistant" as const;

export interface OpenAssistantDetail {
  readonly initialInput?: string | undefined;
}

export function dispatchOpenAssistant(detail?: OpenAssistantDetail): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<OpenAssistantDetail>(OPEN_ASSISTANT_EVENT, detail ? { detail } : undefined),
    );
  }
}
