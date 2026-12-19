import { Container } from "@portfolio/design-system";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import type { Dictionary } from "@/modules/i18n";

export function AiWorkflowSection({ dict }: { readonly dict: Dictionary }) {
  return (
    <section className="border-t border-line-faint py-16 sm:py-24" data-testid="ai-editorial">
      <Container>
        <div className="grid gap-9 rounded-2xl bg-[#29221d] px-6 py-8 text-[#f3e8dd] sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <div>
            <p className="mb-4 font-mono text-xs uppercase tracking-wider text-[#edae78]">
              {dict.home.aiWorkflowIndex}
            </p>
            <h2 className="font-[Georgia,serif] text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] tracking-[-.055em]">
              {dict.home.aiWorkflowTitle}
            </h2>
            <p className="mt-5 max-w-[37ch] leading-relaxed text-[#e4cdb9]">
              {dict.home.aiWorkflowIntro}
            </p>
            <AssistantTriggerButton
              label={dict.home.aiTryConsoleLabel}
              testId="ai-workflow-console-trigger"
              className="mt-6 inline-flex min-h-11 items-center rounded-md bg-[#e8b888] px-4 text-sm font-semibold text-[#302319] hover:bg-[#f0cda9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0cda9]"
            />
          </div>
          <ol className="divide-y divide-[#796354] border-y border-[#796354]">
            {dict.home.aiWorkflowSteps.map((item) => (
              <li key={item.step} className="grid grid-cols-[2rem_1fr] gap-2 py-4">
                <span className="font-mono text-sm text-[#edae78]">{item.step}</span>
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#e4cdb9]">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
