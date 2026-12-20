"use client";
import { useEffect, useState } from "react";
import type { Draft } from "@/modules/drafts/types";
import { api, errorText } from "./client";

type Preview = {
  paths: { path: string; blobSha: string | null }[];
  activePath: string | null;
  latestPublication?: Pub | null;
};
type Pub = { id: string; status: string; commitSha?: string; error?: string; action: string };
export function Publication({ draft, disabled }: { draft: Draft; disabled: boolean }) {
  const [plan, setPlan] = useState<{
      preview: Preview;
      action: "publish" | "unpublish";
      key: string;
      rev: string;
    } | null>(null),
    [pub, setPub] = useState<Pub | null>(null),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  const path = `/api/drafts/${draft.id}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: reload on an external revision change.
  useEffect(() => {
    let current = true;
    setPlan(null);
    api<{ latestPublication?: Pub | null }>(path)
      .then((r) => {
        if (current) setPub(r.latestPublication ?? null);
      })
      .catch(() => {
        if (current) setErr("Status de produção indisponível.");
      });
    return () => {
      current = false;
    };
  }, [path, draft.revision]);
  useEffect(() => {
    if (!pub || !["awaiting_deploy", "unavailable"].includes(pub.status)) return;
    const t = setInterval(() => {
      api<{ publication: Pub }>("/api/publications/" + encodeURIComponent(pub.id))
        .then((r) => {
          setPub(r.publication);
          setErr("");
        })
        .catch(() => setErr("Não foi possível verificar o deploy."));
    }, 5000);
    return () => clearInterval(t);
  }, [pub]);
  async function review(action: "publish" | "unpublish") {
    setBusy(true);
    setErr("");
    try {
      const preview = await api<Preview>("/api/drafts/" + draft.id + "/publication-preview");
      if (action === "unpublish" && !preview.activePath)
        throw Error("Não há uma versão pública para retirar.");
      setPlan({ preview, action, key: crypto.randomUUID(), rev: draft.revision });
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  async function commit() {
    if (!plan || disabled || plan.rev !== draft.revision) return;
    setBusy(true);
    setErr("");
    try {
      const { publication } = await api<{ publication: Pub }>("/api/publications", "POST", {
        draftId: draft.id,
        revision: plan.rev,
        operationId: plan.key,
        action: plan.action,
        expectedBlobs: Object.fromEntries(plan.preview.paths.map((p) => [p.path, p.blobSha])),
      });
      setPub(publication);
      setPlan(null);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  const states: Record<string, string> = {
    awaiting_deploy: "Aguardando confirmação do deploy",
    live:
      pub?.action === "unpublish"
        ? "Retirada confirmada em produção"
        : "No ar · produção confirmada",
    unavailable: "Status de produção indisponível · nova verificação automática",
    failed_commit: "Falha ao gravar no repositório",
    failed_deploy: "Falha no deploy",
  };
  return (
    <section className="asideBox">
      <small>03 / PRODUÇÃO</small>
      <h3>Publicação</h3>
      <p>
        {pub
          ? states[pub.status] || "Status de produção indisponível"
          : "Salvar o texto não o coloca no ar."}
      </p>
      {!plan ? (
        <div className="vButtons">
          <button
            type="button"
            disabled={disabled || busy || pub?.status === "awaiting_deploy"}
            onClick={() => review("publish")}
          >
            Revisar publicação ↗
          </button>
          <button
            type="button"
            className="quiet"
            disabled={disabled || busy || pub?.status === "awaiting_deploy"}
            onClick={() => review("unpublish")}
          >
            Despublicar…
          </button>
        </div>
      ) : (
        <div>
          <strong>
            {plan.action === "publish" ? "Publicar esta revisão?" : "Retirar esta versão do ar?"}
          </strong>
          <p>
            {plan.action === "publish"
              ? "O artigo e seus metadados entrarão no repositório público."
              : "Após o deploy, o artigo sai das listas, RSS e sitemap. Histórico no GitHub e cópias de terceiros permanecem."}
          </p>
          {plan.preview.paths.map((p) => (
            <code className="wrapCode" key={p.path}>
              {p.path}
            </code>
          ))}
          <button type="button" className="copper" disabled={disabled || busy} onClick={commit}>
            Confirmar {plan.action === "publish" ? "publicação" : "retirada"}
          </button>
          <button type="button" onClick={() => setPlan(null)}>
            Cancelar
          </button>
        </div>
      )}
      {err && <p role="alert">{err}</p>}
    </section>
  );
}
