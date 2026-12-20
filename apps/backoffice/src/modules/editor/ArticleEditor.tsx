"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Draft, DraftFrontmatter } from "@/modules/drafts/types";
import { api, errorText, HttpError } from "./client";
import { History } from "./History";
import { openVisual } from "./markdown";
import { Publication } from "./Publication";
import { RichBody } from "./RichBody";

type Mode = "Visual" | "Markdown" | "Prévia";
type Fields = "title" | "summary" | "body";
export function ArticleEditor({ id }: { id: string }) {
  const router = useRouter(),
    path = "/api/drafts/" + encodeURIComponent(id);
  const [base, setBase] = useState<Draft | null>(null),
    [meta, setMeta] = useState<DraftFrontmatter>({}),
    [body, setBody] = useState(""),
    [mode, setMode] = useState<Mode>("Visual"),
    [tab, setTab] = useState("Texto"),
    [stamp, setStamp] = useState(0);
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [conflict, setConflict] = useState(false),
    [proposal, setProposal] = useState(false),
    [fields, setFields] = useState<Fields[]>(["title", "summary", "body"]),
    [translate, setTranslate] = useState(false);
  const savedSource = useRef<Draft | null>(null);
  const display = useCallback((d: Draft) => {
    setBase(d);
    setMeta(d.frontmatter);
    setBody(d.body);
    setMode(openVisual(d.body) ? "Visual" : "Markdown");
    setStamp((v) => v + 1);
    setConflict(false);
    setError("");
    setTab("Texto");
  }, []);
  useEffect(() => {
    api<{ draft: Draft }>(path)
      .then((r) => display(r.draft))
      .catch((e) => setError(errorText(e)));
  }, [path, display]);
  const dirty =
    !!base &&
    (proposal || body !== base.body || JSON.stringify(meta) !== JSON.stringify(base.frontmatter));
  useEffect(() => {
    if (!dirty) return;
    const leave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);
  function leave() {
    return !dirty || window.confirm("Descartar as alterações locais e sair?");
  }
  function publishError(e: unknown) {
    setError(errorText(e));
    if (e instanceof HttpError && e.status === 409) setConflict(true);
  }
  async function save() {
    if (!base || busy) return;
    setBusy(true);
    setError("");
    try {
      if (proposal) {
        const source = savedSource.current;
        if (!source) throw Error("Original indisponível.");
        const current = (await api<{ draft: Draft }>(path)).draft;
        if (current.revision !== source.revision)
          throw Error("A revisão do original mudou. Descarte a proposta e gere outra.");
        if (!meta.translationKey || !meta.slug || !meta.title)
          throw Error("Preencha título, slug e chave de tradução em Metadados.");
        const siblings = (await api<{ drafts: Draft[] }>("/api/drafts")).drafts;
        if (
          siblings.some(
            (s) => s.locale === base.locale && s.frontmatter.translationKey === meta.translationKey,
          )
        )
          throw Error("Já existe um rascunho neste idioma. Nada foi sobrescrito.");
        const { draft } = await api<{ draft: Draft }>("/api/drafts", "POST", {
          locale: base.locale,
          frontmatter: meta,
          body,
        });
        setProposal(false);
        router.push("/articles/" + draft.id);
        return;
      }
      display(
        (
          await api<{ draft: Draft }>(path, "PUT", {
            expectedRevision: base.revision,
            frontmatter: meta,
            body,
          })
        ).draft,
      );
      setNotice("Revisão salva. O site não mudou.");
    } catch (e) {
      publishError(e);
    } finally {
      setBusy(false);
    }
  }
  async function openTranslation(auto: boolean) {
    if (!base || dirty) return;
    setBusy(true);
    setError("");
    try {
      if (!meta.translationKey)
        throw Error("Defina a chave de tradução em Metadados e salve o original.");
      const lang: Draft["locale"] = base.locale === "en" ? "pt-br" : "en";
      const existing = (await api<{ drafts: Draft[] }>("/api/drafts")).drafts.find(
        (d) => d.locale === lang && d.frontmatter.translationKey === meta.translationKey,
      );
      if (existing) {
        setNotice("Abrindo o rascunho existente, sem alterar seu conteúdo.");
        router.push("/articles/" + existing.id);
        return;
      }
      const p = auto
        ? (
            await api<{
              proposal: { frontmatter: DraftFrontmatter; body: string; locale: Draft["locale"] };
            }>(path + "/translations", "POST", { expectedRevision: base.revision, fields })
          ).proposal
        : { frontmatter: { ...meta, title: "", summary: "", slug: "" }, body: "", locale: lang };
      savedSource.current = base;
      display({ ...base, ...p });
      setProposal(true);
      setTranslate(false);
      setNotice(
        "Proposta ainda não salva. Revise o texto e os metadados; aceitar cria um novo rascunho privado, sem publicar.",
      );
    } catch (e) {
      publishError(e);
    } finally {
      setBusy(false);
    }
  }
  const setField = (key: string, value: unknown) => {
    setMeta((prev) => ({ ...prev, [key]: value }));
    setNotice("");
  };
  if (!base) return <p role="status">{error || "Carregando rascunho…"}</p>;
  return (
    <>
      <div className="bread">
        <Link
          href="/articles"
          onClick={(e) => {
            if (!leave()) e.preventDefault();
          }}
        >
          ← Artigos
        </Link>
        <span>/</span>
        {proposal ? "Tradução" : "Edição"}
      </div>
      <div className="eyebrow">
        <span /> {proposal ? "REVISÃO DE TRADUÇÃO" : "MESA DE EDIÇÃO"}{" "}
        <em>/ {base.locale.toUpperCase()}</em>
      </div>
      <div className="editHero">
        <div>
          <h1>
            {meta.title || "Artigo sem título"}
            <span>.</span>
          </h1>
          <p>{meta.summary || "Rascunho editorial privado"}</p>
        </div>
      </div>
      <div className="workbar">
        <div className="tabs">
          {["Texto", "Metadados", ...(proposal ? [] : ["Histórico"])].map((t) => (
            <button type="button" key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="copper"
          disabled={!dirty || busy || conflict}
          onClick={save}
        >
          {proposal ? "Aceitar como rascunho" : "Salvar rascunho"}
        </button>
      </div>
      {notice && (
        <div className="feedback" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="feedback" role="alert">
          {error}
        </div>
      )}
      {conflict && (
        <div className="panel">
          <strong>Há uma revisão mais recente.</strong>
          <p>Seu texto continua neste editor. Copie-o em Markdown antes de recarregar.</p>
          <button type="button" onClick={() => setMode("Markdown")}>
            Ver meu Markdown
          </button>{" "}
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Descartar suas alterações locais e carregar a revisão mais recente?",
                )
              )
                api<{ draft: Draft }>(path)
                  .then((r) => display(r.draft))
                  .catch(publishError);
            }}
          >
            Carregar versão salva
          </button>
        </div>
      )}
      <div className="workspace">
        <div className="canvas">
          {tab === "Texto" ? (
            <>
              <div className="sheetHead">
                <small>01 / MANUSCRITO</small>
                <div className="switcher">
                  {(["Visual", "Markdown", "Prévia"] as const).map((m) => (
                    <button
                      type="button"
                      key={m}
                      aria-pressed={mode === m}
                      disabled={m === "Visual" && !openVisual(body)}
                      onClick={() => setMode(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              {mode === "Visual" ? (
                <RichBody key={stamp} initial={body} onChange={setBody} />
              ) : mode === "Markdown" ? (
                <>
                  {!openVisual(body) && (
                    <p className="feedback">
                      O modo visual não preservaria esta marcação. O Markdown original foi mantido.
                    </p>
                  )}
                  <textarea
                    className="raw"
                    aria-label="Markdown do artigo"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </>
              ) : openVisual(body) ? (
                <RichBody key={"preview" + stamp} initial={body} readOnly />
              ) : (
                <>
                  <p>Marcação especial exibida como texto, sem executar MDX.</p>
                  <pre className="rawPreview">{body}</pre>
                </>
              )}
            </>
          ) : tab === "Histórico" ? (
            <History
              draft={base}
              disabled={dirty || busy}
              onRestore={(d) => {
                display(d);
                setNotice("Revisão restaurada no rascunho privado.");
              }}
            />
          ) : (
            <div className="meta">
              <small>02 / FICHA EDITORIAL</small>
              <h2>Metadados</h2>
              {(
                [
                  ["title", "Título"],
                  ["summary", "Resumo"],
                  ["slug", "Slug"],
                  ["translationKey", "Chave de tradução"],
                  ["publishedAt", "Data de publicação"],
                  ["updatedAt", "Data de atualização"],
                ] as const
              ).map(([k, label]) => (
                <label key={k}>
                  {label}
                  <input
                    type={k.endsWith("At") ? "date" : "text"}
                    value={meta[k] || ""}
                    readOnly={proposal && k === "translationKey"}
                    onChange={(e) => setField(k, e.target.value)}
                  />
                </label>
              ))}
              <label>
                Tags (separadas por vírgula)
                <input
                  key={stamp}
                  defaultValue={meta.tags?.join(", ") || ""}
                  onChange={(e) =>
                    setField(
                      "tags",
                      e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    )
                  }
                />
              </label>
            </div>
          )}
        </div>
        <aside>
          <section className="asideBox">
            <small>02 / DOCUMENTO</small>
            <h3>Ficha do texto</h3>
            <dl>
              <dt>Idioma</dt>
              <dd>{base.locale === "en" ? "English" : "Português"}</dd>
              <dt>Estado</dt>
              <dd>{proposal ? "Em revisão" : dirty ? "Não salvo" : "Salvo"}</dd>
              <dt>Palavras</dt>
              <dd>{body.trim() ? body.trim().split(/\s+/).length : 0}</dd>
            </dl>
          </section>
          {!proposal ? (
            <>
              <Publication draft={base} disabled={dirty || busy || conflict} />
              <section className="asideBox">
                <small>04 / IDIOMAS</small>
                <h3>Tradução</h3>
                <button
                  type="button"
                  disabled={dirty || busy}
                  onClick={() => setTranslate(!translate)}
                >
                  Versão em {base.locale === "en" ? "português" : "inglês"} →
                </button>
                {translate && (
                  <div>
                    <p>
                      Escolha quais campos enviar à OpenAI. Código e destinos de links ficam fora do
                      pedido.
                    </p>
                    {(["title", "summary", "body"] as const).map((f, i) => (
                      <label className="check" key={f}>
                        <input
                          type="checkbox"
                          checked={fields.includes(f)}
                          onChange={() =>
                            setFields((p) => (p.includes(f) ? p.filter((v) => v !== f) : [...p, f]))
                          }
                        />
                        {["Título", "Resumo", "Texto"][i]}
                      </label>
                    ))}
                    <div className="vButtons">
                      <button
                        type="button"
                        disabled={busy || !fields.length}
                        onClick={() => openTranslation(true)}
                      >
                        Gerar proposta
                      </button>
                      <button type="button" disabled={busy} onClick={() => openTranslation(false)}>
                        Traduzir manualmente
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!leave() || !savedSource.current) return;
                display(savedSource.current);
                setProposal(false);
                setNotice("");
              }}
            >
              Descartar proposta
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
