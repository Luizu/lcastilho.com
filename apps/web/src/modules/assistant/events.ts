export const OPEN_ASSISTANT_EVENT = "lc:open-assistant" as const;

export function dispatchOpenAssistant(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_ASSISTANT_EVENT));
  }
}
