export interface MetricStatProps {
  readonly value: string;
  readonly label: string;
  readonly detail?: string;
}

export function MetricStat({ value, label, detail }: MetricStatProps) {
  return (
    <div className="flex flex-col gap-1 border-l border-line-subtle pl-4">
      <span className="font-mono text-2xl font-semibold tracking-tight text-ink-primary tabular-nums sm:text-3xl">
        {value}
      </span>
      <span className="text-sm font-medium text-ink-secondary">{label}</span>
      {detail ? <span className="font-mono text-xs text-ink-tertiary">{detail}</span> : null}
    </div>
  );
}
