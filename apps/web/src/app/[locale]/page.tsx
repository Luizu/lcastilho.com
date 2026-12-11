import { isLocale } from "@portfolio/content";
import { Badge, Container, Hairline, MetricStat } from "@portfolio/design-system";
import { notFound } from "next/navigation";
import { getDictionary } from "@/modules/i18n";

interface LocaleHomePageProps {
  readonly params: Promise<{ locale: string }>;
}

export default async function LocaleHomePage({ params }: LocaleHomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);

  return (
    <div className="py-16">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <Badge tone="accent">{dict.hero.eyebrow}</Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-ink-primary sm:text-5xl">
            {dict.hero.title}
          </h1>
          <p className="max-w-[68ch] text-base leading-relaxed text-ink-secondary">
            {dict.hero.subtitle}
          </p>
        </div>
        <Hairline />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <MetricStat
            value="349k+"
            label={dict.metrics.ordersLabel}
            detail={dict.metrics.ordersDetail}
          />
          <MetricStat value="-66%" label={dict.metrics.ciLabel} detail={dict.metrics.ciDetail} />
          <MetricStat
            value="39ms"
            label={dict.metrics.latencyLabel}
            detail={dict.metrics.latencyDetail}
          />
        </div>
      </Container>
    </div>
  );
}
