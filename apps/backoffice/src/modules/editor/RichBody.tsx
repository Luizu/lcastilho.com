"use client";
import { baseKeymap, setBlockType, toggleMark } from "prosemirror-commands";
import { history, redo, undo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { schema } from "prosemirror-markdown";
import { splitListItem, wrapInList } from "prosemirror-schema-list";
import { EditorState, Plugin, TextSelection } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { useEffect, useRef, useState } from "react";
import { openVisual, safeUrl, saveVisual } from "./markdown";

type Props = { initial: string; onChange?: (v: string) => void; readOnly?: boolean };
export function RichBody({ initial, onChange, readOnly = false }: Props) {
  const mount = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null),
    change = useRef(onChange);
  change.current = onChange;
  const [insert, setInsert] = useState<"link" | "image" | null>(null),
    [href, setHref] = useState(""),
    [caption, setCaption] = useState(""),
    [error, setError] = useState("");
  const selection = useRef({ from: 0, to: 0 });
  const initialSource = useRef(initial);
  useEffect(() => {
    const doc = openVisual(initialSource.current);
    if (!mount.current || !doc) return;
    const v = new EditorView(mount.current, {
      editable: () => !readOnly,
      attributes: {
        role: readOnly ? "document" : "textbox",
        "aria-label": readOnly ? "Prévia do artigo" : "Corpo do artigo",
        "aria-multiline": "true",
        spellcheck: "true",
      },
      state: EditorState.create({
        doc,
        plugins: [
          history(),
          keymap({
            "Mod-z": undo,
            "Shift-Mod-z": redo,
            "Mod-b": toggleMark(schema.marks.strong!),
            "Mod-i": toggleMark(schema.marks.em!),
            Enter: splitListItem(schema.nodes.list_item!),
          }),
          keymap(baseKeymap),
          new Plugin({
            filterTransaction(tr) {
              let safe = true;
              tr.doc.descendants((n) => {
                if (n.type.name === "image" && !safeUrl(n.attrs.src, true)) safe = false;
                if (n.marks.some((m) => m.type.name === "link" && !safeUrl(m.attrs.href)))
                  safe = false;
              });
              return safe;
            },
          }),
        ],
      }),
      dispatchTransaction(tr) {
        v.updateState(v.state.apply(tr));
        if (tr.docChanged) change.current?.(saveVisual(v.state.doc));
      },
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
  }, [readOnly]);
  const run = (fn: typeof undo) => {
    const v = view.current;
    if (v) {
      fn(v.state, v.dispatch);
      v.focus();
    }
  };
  function start(kind: "link" | "image") {
    const v = view.current;
    if (!v) return;
    const { from, to } = v.state.selection;
    selection.current = { from, to };
    setCaption(v.state.doc.textBetween(from, to));
    setHref("");
    setError("");
    setInsert(kind);
  }
  return (
    <>
      {!readOnly && (
        <div className="toolrow" role="toolbar" aria-label="Formatação">
          {(
            [
              ["¶", "Parágrafo", setBlockType(schema.nodes.paragraph!)],
              ["H2", "Título de seção", setBlockType(schema.nodes.heading!, { level: 2 })],
              ["H3", "Subtítulo", setBlockType(schema.nodes.heading!, { level: 3 })],
              ["B", "Negrito", toggleMark(schema.marks.strong!)],
              ["𝑖", "Itálico", toggleMark(schema.marks.em!)],
              ["• ≡", "Lista", wrapInList(schema.nodes.bullet_list!)],
              ["1.", "Lista numerada", wrapInList(schema.nodes.ordered_list!)],
              ["‹›", "Código inline", toggleMark(schema.marks.code!)],
              ["{ }", "Bloco de código", setBlockType(schema.nodes.code_block!, { params: "" })],
            ] as const
          ).map(([icon, label, fn]) => (
            <button
              type="button"
              key={label}
              title={label}
              aria-label={label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(fn)}
            >
              {icon}
            </button>
          ))}
          <button type="button" onClick={() => start("link")}>
            Link
          </button>
          <button type="button" onClick={() => start("image")}>
            Imagem
          </button>
        </div>
      )}
      {insert && (
        <div className="insert">
          <label>
            {insert === "link" ? "Texto do link" : "Texto alternativo"}
            <input value={caption} onChange={(e) => setCaption(e.target.value)} />
          </label>
          <label>
            Endereço
            <input value={href} onChange={(e) => setHref(e.target.value)} />
          </label>
          <button
            type="button"
            onClick={() => {
              const v = view.current;
              if (!v || !safeUrl(href, insert === "image")) {
                setError("Use uma URL segura ou caminho relativo.");
                return;
              }
              const { from, to } = selection.current;
              const tr = v.state.tr;
              tr.setSelection(TextSelection.create(tr.doc, from, to));
              tr.replaceSelectionWith(
                insert === "image"
                  ? schema.nodes.image!.create({ src: href, alt: caption })
                  : schema.text(caption || href, [schema.marks.link!.create({ href })]),
                false,
              );
              v.dispatch(tr);
              setInsert(null);
              v.focus();
            }}
          >
            Inserir
          </button>
          <button type="button" onClick={() => setInsert(null)}>
            Cancelar
          </button>
          {error && <span role="alert">{error}</span>}
        </div>
      )}
      <div ref={mount} className="bodyFrame" />
    </>
  );
}
