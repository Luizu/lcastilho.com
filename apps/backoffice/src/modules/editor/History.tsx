"use client";
import { useEffect, useState } from "react";
import type { Draft, DraftVersion } from "@/modules/drafts/types";
import { api, errorText } from "./client";
export function History({
  draft,
  disabled,
  onRestore,
}: {
  draft: Draft;
  disabled: boolean;
  onRestore: (d: Draft) => void;
}) {
  const [versions, setVersions] = useState<DraftVersion[]>([]),
    [older, setOlder] = useState<Draft | null>(null),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const path = "/api/drafts/" + draft.id + "/history";
  // biome-ignore lint/correctness/useExhaustiveDependencies: reload on an external revision change.
  useEffect(() => {
    setOlder(null);
    api<{ versions: DraftVersion[] }>(path)
      .then((r) => setVersions(r.versions))
      .catch((e) => setErr(errorText(e)));
  }, [path, draft.revision]);
  async function open(id: string) {
    setErr("");
    try {
      setOlder((await api<{ draft: Draft }>(path + "?revision=" + encodeURIComponent(id))).draft);
    } catch (e) {
      setErr(errorText(e));
    }
  }
  async function restore() {
    if (!older || disabled) return;
    setBusy(true);
    try {
      onRestore(
        (
          await api<{ draft: Draft }>(path, "POST", {
            revision: older.revision,
            expectedRevision: draft.revision,
          })
        ).draft,
      );
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2>Histórico privado</h2>
      {versions.map((v) => (
        <div className="version" key={v.revision}>
          <code>{v.revision.slice(0, 8)}</code>
          <span>{new Date(v.updatedAt).toLocaleString("pt-BR")}</span>
          <button type="button" onClick={() => open(v.revision)}>
            Abrir versão
          </button>
        </div>
      ))}
      {older && (
        <div>
          <h3>{older.frontmatter.title || "Sem título"}</h3>
          <pre className="rawPreview">{older.body}</pre>
          <p>Restaurar gera uma nova revisão privada. O site não será alterado.</p>
          <button
            type="button"
            disabled={disabled || busy || older.revision === draft.revision}
            onClick={restore}
          >
            Restaurar como nova revisão
          </button>
        </div>
      )}
      {err && <p role="alert">{err}</p>}
    </section>
  );
}
