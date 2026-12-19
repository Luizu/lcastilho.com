export function MetricReveal({ value }: { readonly value: string }) {
  const split = value.split("→");
  return split.length === 2 ? (
    <span data-metric="comparison">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        <span data-beat="from">{split[0]?.trim()}</span>
        <span data-beat="arrow"> → </span>
        <span data-beat="to">{split[1]?.trim()}</span>
      </span>
    </span>
  ) : (
    <span data-metric="value">
      <span data-beat="to">{value}</span>
    </span>
  );
}
