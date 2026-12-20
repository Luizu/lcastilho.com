import type { CaseStudyDocument, Locale } from "@portfolio/content/client";

export interface CaseVignetteProps {
  readonly doc: CaseStudyDocument;
  readonly locale: Locale;
  readonly variant?: "card" | "detail";
}

type KnownVignetteKey =
  | "omnichannel-logistics"
  | "checkout-payments-pos"
  | "ai-discovery-search"
  | "backend-migrations-cdc";

function isKnownVignetteKey(key: string): key is KnownVignetteKey {
  return (
    key === "omnichannel-logistics" ||
    key === "checkout-payments-pos" ||
    key === "ai-discovery-search" ||
    key === "backend-migrations-cdc"
  );
}

function StatusPill({ label }: { readonly label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-status-ok-tint px-2.5 py-0.5 font-mono text-[11px] font-medium text-status-ok">
      <span className="h-1.5 w-1.5 rounded-full bg-status-ok" aria-hidden="true" />
      {label}
    </span>
  );
}

function renderKnownVignette(key: KnownVignetteKey, locale: Locale, index: string) {
  const isPt = locale === "pt-br";

  switch (key) {
    case "omnichannel-logistics":
      return {
        kicker: isPt ? `CASE ${index} · FLUXO ILUSTRATIVO` : `CASE ${index} · ILLUSTRATIVE FLOW`,
        status: isPt ? "Em produção" : "In production",
        body: (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <div className="rounded-[6px] border border-line-subtle bg-canvas px-3 py-2.5">
                <p className="font-mono text-[10px] text-ink-tertiary">BACKOFFICE</p>
                <p className="text-xs font-semibold text-ink-primary">
                  {isPt ? "Política XLSX" : "XLSX Policy"}
                </p>
              </div>
              <span
                className="hidden font-mono text-xs text-ink-tertiary sm:inline"
                aria-hidden="true"
              >
                →
              </span>
              <div className="rounded-[6px] border border-accent-ring bg-accent-tint px-3 py-2.5">
                <p className="font-mono text-[10px] text-ink-tertiary">
                  {isPt ? "IDEMPOTENTE" : "IDEMPOTENT"}
                </p>
                <p className="text-xs font-semibold text-accent">
                  {isPt ? "Despacho 3→1" : "Dispatch 3→1"}
                </p>
              </div>
              <span
                className="hidden font-mono text-xs text-ink-tertiary sm:inline"
                aria-hidden="true"
              >
                →
              </span>
              <div className="rounded-[6px] border border-line-subtle bg-canvas px-3 py-2.5">
                <p className="font-mono text-[10px] text-ink-tertiary">
                  {isPt ? "HISTÓRICO" : "HISTORY"}
                </p>
                <p className="text-xs font-semibold text-ink-primary tabular-nums">
                  {isPt ? "349k Pedidos" : "349k Orders"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-tertiary">
              <span>{isPt ? "6 repositórios · 3 serviços" : "6 repositories · 3 services"}</span>
              <span className="text-accent tabular-nums">
                {isPt ? "-66% tempo de CI" : "-66% CI runtime"}
              </span>
            </div>
          </div>
        ),
      };

    case "checkout-payments-pos":
      return {
        kicker: isPt
          ? `CASE ${index} · PERFIL DE LATÊNCIA PDV`
          : `CASE ${index} · POS LATENCY PROFILE`,
        status: "-75% p50",
        body: (
          <div className="space-y-3">
            <div className="grid grid-cols-[62px_1fr_52px] items-center gap-3 font-mono text-[11.5px]">
              <span className="text-ink-tertiary">{isPt ? "ANTES" : "BEFORE"}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-canvas">
                <div className="h-full w-[92%] rounded-full bg-line-strong" />
              </div>
              <span className="text-right text-ink-secondary tabular-nums">155ms</span>
            </div>
            <div className="grid grid-cols-[62px_1fr_52px] items-center gap-3 font-mono text-[11.5px]">
              <span className="text-accent">{isPt ? "DEPOIS" : "AFTER"}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-canvas">
                <div className="h-full w-[25%] rounded-full bg-accent" />
              </div>
              <span className="text-right font-semibold text-accent tabular-nums">39ms</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-line-faint pt-2.5 font-mono text-[11px] text-ink-tertiary tabular-nums">
              <span>
                ePay retries: <strong className="font-medium text-ink-primary">~500 → 1</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Race errors:{" "}
                <strong className="font-medium text-status-ok">
                  {isPt ? "~40 → 0/dia" : "~40 → 0/day"}
                </strong>
              </span>
            </div>
          </div>
        ),
      };

    case "ai-discovery-search":
      return {
        kicker: isPt
          ? `CASE ${index} · PIPELINE DETERMINÍSTICO`
          : `CASE ${index} · DETERMINISTIC PIPELINE`,
        status: "Multi-tenant",
        body: (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-[6px] border border-line-subtle bg-canvas px-3 py-2 text-xs text-ink-primary">
              <span className="truncate">
                {isPt
                  ? '"brinquedo educativo 6 anos até R$150"'
                  : '"educational gift for 6yo under $30"'}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-accent">Zod ↵</span>
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              <span className="rounded-full border border-accent-ring bg-accent-tint px-2.5 py-0.5 text-accent">
                minAge: 6
              </span>
              <span className="rounded-full border border-accent-ring bg-accent-tint px-2.5 py-0.5 text-accent">
                {isPt ? "maxPrice: 15000" : "maxPrice: 3000"}
              </span>
              <span className="rounded-full border border-line-subtle bg-canvas px-2.5 py-0.5 text-ink-secondary">
                inStockOnly: true
              </span>
              <span className="rounded-full border border-line-subtle bg-canvas px-2.5 py-0.5 text-ink-secondary">
                budgetCap: Redis
              </span>
            </div>
          </div>
        ),
      };

    case "backend-migrations-cdc":
      return {
        kicker: `CASE ${index} · STREAMING CDC`,
        status: "+40% queries",
        body: (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
              <span className="rounded-[6px] border border-line-subtle bg-canvas px-2.5 py-1.5 text-ink-primary">
                PostgreSQL WAL
              </span>
              <span className="text-ink-tertiary" aria-hidden="true">
                →
              </span>
              <span className="rounded-[6px] border border-accent-ring bg-accent-tint px-2.5 py-1.5 text-accent">
                Debezium CDC
              </span>
              <span className="text-ink-tertiary" aria-hidden="true">
                →
              </span>
              <span className="rounded-[6px] border border-line-subtle bg-canvas px-2.5 py-1.5 text-ink-primary">
                Kafka
              </span>
              <span className="text-ink-tertiary" aria-hidden="true">
                →
              </span>
              <span className="rounded-[6px] border border-line-subtle bg-canvas px-2.5 py-1.5 text-ink-primary">
                MongoDB
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-tertiary">
              <span>
                {isPt
                  ? "Migração gradual, sem parar o serviço"
                  : "Phased migration with no downtime"}
              </span>
              <span className="text-ink-secondary">
                {isPt ? "API no ar em 3 meses" : "API live in 3 months"}
              </span>
            </div>
          </div>
        ),
      };

    default: {
      const exhaustive: never = key;
      throw new Error(`Unhandled KnownVignetteKey: ${String(exhaustive)}`);
    }
  }
}

export function CaseVignette({ doc, locale, variant = "card" }: CaseVignetteProps) {
  const { frontmatter } = doc;
  const isPt = locale === "pt-br";
  const isDetail = variant === "detail";

  const content = isKnownVignetteKey(frontmatter.translationKey)
    ? renderKnownVignette(frontmatter.translationKey, locale, frontmatter.index)
    : {
        kicker: `CASE ${frontmatter.index} · ${frontmatter.company.toUpperCase()}`,
        status: isPt ? "Em produção" : "In production",
        body: (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {frontmatter.metrics.slice(0, 3).map((metric, idx) => (
                <div
                  key={metric.label}
                  className={`rounded-[6px] border px-3 py-2.5 ${
                    idx === 0 ? "border-accent-ring bg-accent-tint" : "border-line-subtle bg-canvas"
                  }`}
                >
                  <p
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      idx === 0 ? "text-accent" : "text-ink-primary"
                    }`}
                  >
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-tertiary">{metric.label}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-ink-tertiary">
              {frontmatter.stack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-line-faint bg-canvas px-2.5 py-0.5"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        ),
      };

  return (
    <div
      className={`relative overflow-hidden bg-recessed ${
        isDetail
          ? "rounded-[8px] border border-line-faint p-6 sm:p-7"
          : "flex min-h-[214px] flex-col justify-between border-b border-line-faint p-5 sm:p-6"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 82% 10%, var(--color-accent-muted), transparent 60%)",
        }}
      />

      <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-tertiary">
        <span>{content.kicker}</span>
        <StatusPill label={content.status} />
      </div>

      <div className="relative rounded-[7px] border border-line-subtle bg-surface p-4 shadow-[0_12px_32px_rgba(0,0,0,0.16)] sm:p-5">
        {content.body}
      </div>
    </div>
  );
}
