import type { Locale } from "@portfolio/content/client";

const labels = {
  en: {
    logistics:
      "Store teams can change freight policy without waiting for engineering to release, dispatch in one action, and see in-store orders alongside online purchases.",
    freight: "Self-serve",
    freightLabel: "Freight policy changes, without releases",
    dispatch: "Manual dispatch steps",
    history: "Existing in-store orders added to online history",
    outcomes: "What changed",
  },
  "pt-br": {
    logistics:
      "A operação passou a mudar regras de frete sem esperar um deploy, despachar em uma ação e consultar pedidos de lojas físicas junto às compras online.",
    freight: "Sem deploy",
    freightLabel: "Mudanças nas regras de frete pela operação",
    dispatch: "Etapas manuais de despacho",
    history: "Pedidos físicos adicionados ao histórico online",
    outcomes: "O que mudou",
  },
} as const;
export function logisticsOutcomes(locale: Locale) {
  const t = labels[locale];
  return {
    summary: t.logistics,
    heading: t.outcomes,
    metrics: [
      { value: "3 → 1", label: t.dispatch },
      { value: locale === "en" ? "~349k" : "~349 mil", label: t.history },
      { value: t.freight, label: t.freightLabel },
    ],
  };
}
