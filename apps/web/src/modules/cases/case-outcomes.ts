import type { Locale } from "@portfolio/content/client";

const labels = {
  en: {
    logistics:
      "I built the logistics module for a white-label e-commerce platform. Checkout split orders across stores based on polygon-defined service areas. Store staff could dispatch in one step and update shipping rules without a release.",
    freight: "Store staff",
    freightLabel: "Who can change shipping rules",
    dispatch: "Manual dispatch steps",
    history: "Existing in-store orders added to online history",
    outcomes: "What changed",
  },
  "pt-br": {
    logistics:
      "Construí o módulo logístico de um e-commerce white-label. No checkout, os pedidos eram divididos entre lojas com base em áreas de atendimento definidas por polígonos. A operação passou a despachar em uma etapa e a atualizar regras de frete sem deploy.",
    freight: "Equipe da loja",
    freightLabel: "Quem pode alterar as regras de frete",
    dispatch: "Etapas manuais de despacho",
    history: "Pedidos de lojas físicas incluídos no histórico online",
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
