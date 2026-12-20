export class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    cache: "no-store",
    ...(body !== undefined
      ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new HttpError(data?.error?.message || "Não foi possível concluir a ação.", res.status);
  return data;
}
export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Não foi possível concluir.";
