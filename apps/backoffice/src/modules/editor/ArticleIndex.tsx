"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Draft } from "@/modules/drafts/types";
import { api, errorText } from "./client";
export function ArticleIndex() {
  const [rows, setRows] = useState<Draft[] | null>(null),
    [error, setError] = useState(""),
    [query, setQuery] = useState(""),
    [locale, setLocale] = useState("todos"),
    [adding, setAdding] = useState(false),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  const load = () => {
    setError("");
    api<{ drafts: Draft[] }>("/api/drafts")
      .then((x) => setRows(x.drafts))
      .catch((e) => setError(errorText(e)));
  };
  useEffect(load, []);
  const filtered = rows
    ?.filter(
      (row) =>
        (locale === "todos" || row.locale === locale) &&
        [row.frontmatter.title, row.frontmatter.slug, ...(row.frontmatter.tags || [])]
          .join(" ")
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  async function create(lang: string) {
    setBusy(true);
    setError("");
    try {
      const { draft } = await api<{ draft: Draft }>("/api/drafts", "POST", { locale: lang });
      router.push("/articles/" + encodeURIComponent(draft.id));
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <>
      <div className="eyebrow">
        <span /> CADERNO DE EDIÇÃO <em>/ 01</em>
      </div>
      <div className="indexHero">
        <div>
          <h1>
            Artigos<span>.</span>
          </h1>
          <p>Textos, revisões e versões em dois idiomas.</p>
        </div>
        <button type="button" className="copper" onClick={() => setAdding(!adding)}>
          ＋ Novo artigo
        </button>
      </div>
      {adding && (
        <div className="panel">
          <h3>Idioma do novo artigo</h3>
          <button type="button" disabled={busy} onClick={() => create("pt-br")}>
            Português
          </button>{" "}
          <button type="button" disabled={busy} onClick={() => create("en")}>
            English
          </button>
        </div>
      )}
      <div className="indexBar">
        <label>
          Buscar artigo
          <input
            type="search"
            placeholder="Título, slug ou tag"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Idioma
          <select value={locale} onChange={(e) => setLocale(e.target.value)}>
            <option value="todos">Todos os idiomas</option>
            <option value="pt-br">Português</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>
      {error && (
        <p role="alert">
          {error}{" "}
          <button type="button" onClick={load}>
            Tentar novamente
          </button>
        </p>
      )}
      <div className="rulelabel">
        <span>ÍNDICE DE ARTIGOS</span>
        <span>{filtered?.length ?? "…"} TEXTOS</span>
      </div>
      {filtered?.map((d, i) => (
        <Link href={"/articles/" + encodeURIComponent(d.id)} key={d.id} className="articleRow">
          <span className="num">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <small>{d.locale.toUpperCase()} · RASCUNHO PRIVADO</small>
            <h2>{d.frontmatter.title || "Sem título"}</h2>
            <p>{d.frontmatter.summary || "Sem resumo"}</p>
          </div>
          <time>
            {new Date(d.updatedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
          </time>
          <span aria-hidden>↗</span>
        </Link>
      ))}
      {rows === null && !error && <p>Carregando artigos…</p>}
      {filtered?.length === 0 && (
        <p>
          {rows?.length
            ? "Nenhum artigo corresponde à busca."
            : "Nenhum rascunho por aqui. Crie o primeiro artigo."}
        </p>
      )}
    </>
  );
}
