import { Badge, Container, Hairline, MetricStat } from "@portfolio/design-system";
import { SiteFooter } from "@/modules/navigation/site-footer";
import { SiteHeader } from "@/modules/navigation/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 py-16">
        <Container className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Badge tone="accent">01 / ENGINEERING PORTFOLIO</Badge>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-ink-primary sm:text-5xl">
              Senior Full Stack, AI &amp; Systems Architecture
            </h1>
            <p className="max-w-[68ch] text-base leading-relaxed text-ink-secondary">
              Production engineering cases, architectural decisions, and technical notes by Luiz
              Castilho.
            </p>
          </div>
          <Hairline />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <MetricStat value="349k+" label="Orders Unified" detail="3 distributed services" />
            <MetricStat value="-66%" label="CI Runtime" detail="12,553 tests via SWC" />
            <MetricStat value="39ms" label="POS Print Latency" detail="-75% via Redis & locks" />
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
