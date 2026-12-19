import type { Locale } from "@portfolio/content/client";

const labels = {
  en: {
    logistics:
      "Store staff used to take three steps to dispatch an order. Now they can do it in one, and retry without sending a second shipment. They can also update shipping rules themselves.",
    freight: "Store staff",
    freightLabel: "Who can change shipping rules",
    dispatch: "Manual dispatch steps",
    history: "Existing in-store orders added to online history",
    outcomes: "What changed",
  },
  "pt-br": {
    logistics:
      "Antes, a equipe da loja precisava de três etapas para despachar um pedido. Agora basta uma, e dá para tentar de novo sem duplicar o envio. A própria equipe também pode alterar o frete.",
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
