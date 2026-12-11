import { Container } from "@portfolio/design-system";
import type { Dictionary } from "@/modules/i18n";

export interface AiWorkflowSectionProps {
  readonly dict: Dictionary;
}

export function AiWorkflowSection({ dict }: AiWorkflowSectionProps) {
  return (
    <section className="border-t border-line-subtle py-14 sm:py-16">
      <Container>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
              {dict.home.aiWorkflowIndex}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
              {dict.home.aiWorkflowTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {dict.home.aiWorkflowIntro}
            </p>
          </div>

          <div className="divide-y divide-line-subtle border-t border-b border-line-subtle md:col-span-8">
            {dict.home.aiWorkflowSteps.map((item) => (
              <div
                key={item.step}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <div className="flex items-baseline gap-3 sm:col-span-5">
                  <span className="font-mono text-xs font-medium text-accent">{item.step}</span>
                  <h3 className="text-base font-semibold tracking-tight text-ink-primary">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-ink-secondary sm:col-span-7">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
