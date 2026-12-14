import { Container } from "@portfolio/design-system";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import type { Dictionary } from "@/modules/i18n";

export interface AiWorkflowSectionProps {
  readonly dict: Dictionary;
}

export function AiWorkflowSection({ dict }: AiWorkflowSectionProps) {
  return (
    <section className="border-t border-line-faint py-20 sm:py-24">
      <Container className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.home.aiWorkflowIndex}
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-[36px]">
              {dict.home.aiWorkflowTitle}
            </h2>
            <p className="max-w-[58ch] text-base text-ink-secondary">{dict.home.aiWorkflowIntro}</p>
          </div>

          <AssistantTriggerButton
            label={`>_ ${dict.home.aiTryConsoleLabel}`}
            testId="ai-workflow-console-trigger"
            className="inline-flex h-11 items-center gap-2 rounded-[6px] border border-line-subtle bg-surface px-4 font-mono text-xs font-medium text-ink-primary transition-colors duration-150 hover:border-accent-ring hover:bg-elevated hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {dict.home.aiWorkflowSteps.map((item) => (
            <div
              key={item.step}
              className="flex flex-col gap-2.5 rounded-[8px] border border-line-faint bg-surface p-7 transition-colors duration-150 hover:border-line-strong motion-reduce:transition-none"
            >
              <span className="font-mono text-xs font-medium tracking-[0.06em] text-accent">
                {item.step} / {item.tag}
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.015em] text-ink-primary">
                {item.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-ink-secondary">{item.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
