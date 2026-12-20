"use client";

import { useState } from "react";
import cards from "@/modules/cases/case-editorial.module.css";
import styles from "./font-comparison.module.css";

type Example = {
  readonly key: string;
  readonly label: string;
  readonly metrics: readonly { readonly value: string; readonly label: string }[];
};

const fonts = [
  { id: "georgia", name: "Georgia", hint: "Atual" },
  { id: "newsreader", name: "Newsreader", hint: "Serifa editorial" },
  { id: "sans", name: "IBM Plex Sans", hint: "Sem serifa" },
  { id: "mono", name: "IBM Plex Mono", hint: "Monoespaçada" },
] as const;

export function FontComparison({ examples }: { readonly examples: readonly Example[] }) {
  const [selected, setSelected] = useState(examples[0]?.key);
  const example = examples.find(({ key }) => key === selected);
  if (!example) return null;

  return (
    <div className={styles.lab}>
      <header>
        <h1>Qual fonte funciona melhor no card?</h1>
        <p>Só a fonte dos valores muda. O tamanho, o texto e o espaçamento são iguais.</p>
        <fieldset className={styles.controls}>
          <legend>Exemplo</legend>
          {examples.map(({ key, label }) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === selected}
              onClick={() => setSelected(key)}
            >
              {label}
            </button>
          ))}
        </fieldset>
      </header>
      <section className={styles.grid} aria-label={`Comparação: ${example.label}`}>
        {fonts.map(({ id, name, hint }) => (
          <section key={id} data-font={id} data-testid="font-option">
            <h2>
              {name} <small>{hint}</small>
            </h2>
            <div className={cards.score}>
              <span className={cards.scoreMeta}>Em números</span>
              <dl>
                {example.metrics.map(({ value, label }) => (
                  <div key={label}>
                    <dt className={cards.scoreValue}>{value}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ))}
      </section>
    </div>
  );
}
