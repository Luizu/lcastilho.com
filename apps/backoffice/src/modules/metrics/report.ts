export type WindowDays = 7 | 30;
export type Row = { label: string; count: number };
export type Result = { rows: Row[]; limited: boolean };
export type Section = {
  state: "unavailable" | "ready" | "partial";
  since: string | null;
  rows: Row[];
};
export type Reader = (since: Date, until: Date) => Promise<Result>;

// UTC calendar days (including today). Do not infer coverage from the first observed event.
export async function section(
  days: WindowDays,
  until: Date,
  activated: string | undefined,
  read: Reader,
): Promise<Section> {
  const unavailable: Section = { state: "unavailable", rows: [], since: null };
  if (!activated || !/^\d{4}-\d\d-\d\dT.*Z$/.test(activated)) return unavailable;
  const start = Date.parse(activated);
  const desired = Date.UTC(
    until.getUTCFullYear(),
    until.getUTCMonth(),
    until.getUTCDate() - days + 1,
  );
  if (!Number.isFinite(start) || start >= +until) return unavailable;
  const since = new Date(Math.max(desired, start));
  try {
    const { rows, limited } = await read(since, until);
    if (rows.some((r) => !r.label || !Number.isSafeInteger(r.count) || r.count < 0))
      return unavailable;
    return {
      state: start > desired || limited ? "partial" : "ready",
      since: since.toISOString(),
      rows: [...rows].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    };
  } catch {
    return unavailable;
  }
}
