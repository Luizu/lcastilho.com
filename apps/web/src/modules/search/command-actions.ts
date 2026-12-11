import {
  type ContentKind,
  type Locale,
  type SearchRecord,
  searchRecords,
} from "@portfolio/content/client";

export { getResumePdfPath } from "@/modules/career/timeline-data";

export const CANONICAL_EMAIL = "contato@lcastilho.com";

export type QuickActionId =
  | "open-assistant"
  | "toggle-theme"
  | "toggle-locale"
  | "copy-email"
  | "download-cv"
  | "open-contact";

export type CommandItem =
  | {
      readonly id: string;
      readonly kind: "navigate";
      readonly group: ContentKind;
      readonly title: string;
      readonly subtitle: string;
      readonly href: string;
    }
  | {
      readonly id: string;
      readonly kind: "action";
      readonly actionId: QuickActionId;
      readonly title: string;
      readonly subtitle: string;
    };

function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function moveSelectionIndex(current: number, delta: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return (((current + delta) % total) + total) % total;
}

export function getCommandGroupLabel(item: CommandItem, locale: Locale): string {
  switch (item.kind) {
    case "navigate": {
      switch (item.group) {
        case "case":
          return "Case";
        case "blog":
          return "Blog";
        default: {
          const exhaustive: never = item.group;
          throw new Error(`Unhandled ContentKind: ${String(exhaustive)}`);
        }
      }
    }
    case "action": {
      switch (locale) {
        case "en":
          return "Action";
        case "pt-br":
          return "Ação";
        default: {
          const exhaustive: never = locale;
          throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
        }
      }
    }
    default: {
      const exhaustive: never = item;
      throw new Error(`Unhandled CommandItem: ${String(exhaustive)}`);
    }
  }
}

function getQuickActions(locale: Locale): CommandItem[] {
  switch (locale) {
    case "en":
      return [
        {
          id: "action:assistant",
          kind: "action",
          actionId: "open-assistant",
          title: "Ask AI Assistant",
          subtitle: "Query verified cases, metrics, and architecture",
        },
        {
          id: "action:theme",
          kind: "action",
          actionId: "toggle-theme",
          title: "Toggle Dark / Light Theme",
          subtitle: "Mineral Paper ↔ Full Obsidian",
        },
        {
          id: "action:locale",
          kind: "action",
          actionId: "toggle-locale",
          title: "Switch Language to PT-BR",
          subtitle: "Preserve current route",
        },
        {
          id: "action:email",
          kind: "action",
          actionId: "copy-email",
          title: "Copy Email Address",
          subtitle: CANONICAL_EMAIL,
        },
        {
          id: "action:cv",
          kind: "action",
          actionId: "download-cv",
          title: "Download ATS Resume (EN PDF)",
          subtitle: "1-page single-column ATS format",
        },
        {
          id: "action:contact",
          kind: "action",
          actionId: "open-contact",
          title: "Contact Luiz Castilho",
          subtitle: "Send a recruiter or engineering inquiry",
        },
      ];
    case "pt-br":
      return [
        {
          id: "action:assistant",
          kind: "action",
          actionId: "open-assistant",
          title: "Perguntar ao Assistente de IA",
          subtitle: "Consulte cases verificados, métricas e arquitetura",
        },
        {
          id: "action:theme",
          kind: "action",
          actionId: "toggle-theme",
          title: "Alternar Tema Claro / Escuro",
          subtitle: "Papel Mineral ↔ Obsidiana",
        },
        {
          id: "action:locale",
          kind: "action",
          actionId: "toggle-locale",
          title: "Mudar Idioma para Inglês (EN)",
          subtitle: "Preserva a rota atual",
        },
        {
          id: "action:email",
          kind: "action",
          actionId: "copy-email",
          title: "Copiar E-mail",
          subtitle: CANONICAL_EMAIL,
        },
        {
          id: "action:cv",
          kind: "action",
          actionId: "download-cv",
          title: "Baixar Currículo ATS (PT-BR PDF)",
          subtitle: "Formato ATS coluna única 1 página",
        },
        {
          id: "action:contact",
          kind: "action",
          actionId: "open-contact",
          title: "Entrar em Contato",
          subtitle: "Enviar mensagem para recrutamento ou engenharia",
        },
      ];
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function buildCommandItems(
  records: readonly SearchRecord[],
  query: string,
  locale: Locale,
): CommandItem[] {
  const matchedRecords: CommandItem[] = searchRecords(records, query, locale, 8).map((record) => ({
    id: record.id,
    kind: "navigate",
    group: record.kind,
    title: record.title,
    subtitle: record.tags.slice(0, 4).join(" · "),
    href: record.url,
  }));

  const normalized = normalizeSearchText(query);
  const actions = getQuickActions(locale).filter(
    (action) =>
      normalized.length === 0 ||
      normalizeSearchText(action.title).includes(normalized) ||
      normalizeSearchText(action.subtitle).includes(normalized),
  );

  return [...matchedRecords, ...actions];
}
