import type { Locale } from "@portfolio/content/client";
import type { AssistantCitation } from "@portfolio/platform/types";

export interface ConsoleCaseLink {
  readonly index: string;
  readonly title: string;
  readonly slug: string;
}

export type ConsoleCommandName =
  | "help"
  | "whoami"
  | "metrics"
  | "cases"
  | "stack"
  | "cv"
  | "resume"
  | "clear";

export const QUICK_CONSOLE_COMMANDS: readonly ("whoami" | "metrics" | "cases" | "stack" | "cv")[] =
  ["whoami", "metrics", "cases", "stack", "cv"];

export type ConsoleCommandResult =
  | {
      readonly kind: "reply";
      readonly content: string;
      readonly citations: readonly AssistantCitation[];
    }
  | { readonly kind: "clear" }
  | null;

function parseCommandName(rawInput: string): ConsoleCommandName | null {
  const normalized = rawInput
    .trim()
    .replace(/^[$/>_]+\s*/, "")
    .trim()
    .toLowerCase();

  switch (normalized) {
    case "help":
    case "whoami":
    case "metrics":
    case "cases":
    case "stack":
    case "cv":
    case "resume":
    case "clear":
      return normalized;
    default:
      return null;
  }
}

export function executeConsoleCommand(
  rawInput: string,
  locale: Locale,
  caseLinks: readonly ConsoleCaseLink[],
): ConsoleCommandResult {
  const command = parseCommandName(rawInput);
  if (!command) {
    return null;
  }

  const isPt = locale === "pt-br";

  switch (command) {
    case "clear":
      return { kind: "clear" };

    case "help":
      return {
        kind: "reply",
        content: isPt
          ? "Comandos locais instantâneos (zero cota de LLM):\n• whoami — perfil sênior e atuação atual\n• metrics — principais números em produção\n• cases — índice direto dos cases publicados\n• stack — tecnologias principais em produção\n• cv — currículos ATS em PDF (PT-BR e EN)\n• clear — limpa o console\n\nQualquer pergunta aberta roda no assistente IA com busca BM25 e citações."
          : "Instant local commands (zero LLM quota):\n• whoami — senior profile & current role\n• metrics — headline production outcomes\n• cases — direct index of published case studies\n• stack — core production technologies\n• cv — ATS-friendly PDF resumes (EN & PT-BR)\n• clear — clears console output\n\nAny free-form question streams from the BM25-grounded AI assistant.",
        citations: [],
      };

    case "whoami":
      return {
        kind: "reply",
        content: isPt
          ? "Luiz Castilho — Engenheiro Full Stack Sênior & IA (6+ anos em produção, remoto de Vila Velha, ES).\nAtualmente na Stefanini LATAM (NIU / Ri Happy) liderando comércio unificado, pagamentos multi-provedor, performance de PDV e busca com IA em TypeScript, Node.js, Next.js e PostgreSQL."
          : "Luiz Castilho — Senior Full Stack & AI Engineer (6+ years in production, remote from Vila Velha, ES, Brazil).\nCurrently at Stefanini LATAM (NIU / Ri Happy) leading unified commerce, multi-provider payments, POS concurrency, and production AI discovery in TypeScript, Node.js, Next.js, and PostgreSQL.",
        citations: [
          {
            kind: "career",
            title: isPt ? "Sobre — Trajetória e Stack Técnica" : "About — Career Timeline & Stack",
            section: isPt ? "Perfil Profissional" : "Career Profile",
            url: `/${locale}/about`,
          },
        ],
      };

    case "metrics":
      return {
        kind: "reply",
        content: isPt
          ? "Resultados verificáveis em produção:\n• 349.000 pedidos físicos e online unificados entre 3 serviços\n• -66% no tempo de CI em 12.553 testes (SWC + bancos isolados)\n• 155ms → 39ms (-75%) na latência de impressão no PDV\n• ~500 → 1 retries na ePay e ~40 → 0 erros diários de race condition\n• +40% em performance de queries (Pecege) · +20% aquisição (FunderPro)"
          : "Verified production outcomes:\n• 349,000 in-store & online orders unified across 3 services\n• -66% CI runtime across 12,553 tests (SWC + isolated DBs)\n• 155ms → 39ms (-75%) POS receipt print latency\n• ~500 → 1 ePay retry storm & ~40 → 0 daily race errors\n• +40% query performance (Pecege) · +20% acquisition (FunderPro)",
        citations: caseLinks.slice(0, 2).map((item) => ({
          kind: "case",
          title: item.title,
          section: `CASE ${item.index}`,
          url: `/${locale}/cases/${item.slug}`,
        })),
      };

    case "cases":
      return {
        kind: "reply",
        content:
          caseLinks.length > 0
            ? caseLinks.map((item) => `${item.index} · ${item.title}`).join("\n")
            : isPt
              ? "Nenhum case publicado encontrado."
              : "No published case studies found.",
        citations: caseLinks.map((item) => ({
          kind: "case",
          title: item.title,
          section: `CASE ${item.index}`,
          url: `/${locale}/cases/${item.slug}`,
        })),
      };

    case "stack":
      return {
        kind: "reply",
        content: isPt
          ? "Backend & Distribuídos: TypeScript, Node.js, Fastify 5, NestJS, PostgreSQL, Redis, MongoDB, RabbitMQ, Kafka, Debezium CDC\nWeb & UI: Next.js 15, React 19, Tailwind CSS, Playwright, Vitest\nIA & Busca: OpenSearch, LLM Tool Calling, Zod, Teto de Custo por Tenant, BM25\nInfra: AWS (RDS, ECS, S3, SQS), Docker, GitHub Actions"
          : "Backend & Distributed: TypeScript, Node.js, Fastify 5, NestJS, PostgreSQL, Redis, MongoDB, RabbitMQ, Kafka, Debezium CDC\nWeb & UI: Next.js 15, React 19, Tailwind CSS, Playwright, Vitest\nAI & Search: OpenSearch, LLM Tool Calling, Zod, Per-Tenant Spend Caps, BM25\nInfra: AWS (RDS, ECS, S3, SQS), Docker, GitHub Actions",
        citations: [
          {
            kind: "career",
            title: isPt ? "Stack Técnica Completa" : "Full Technical Stack",
            section: isPt ? "Sobre" : "About",
            url: `/${locale}/about`,
          },
        ],
      };

    case "cv":
    case "resume":
      return {
        kind: "reply",
        content: isPt
          ? "Currículos ATS de página única prontos para download abaixo (PT-BR e EN):"
          : "Single-page ATS-friendly PDF resumes ready below (EN and PT-BR):",
        citations: [
          {
            kind: "career",
            title: "Resume PDF (EN)",
            section: "ATS · 1 Page",
            url: "/resume/Luiz_Castilho_Resume_EN.pdf",
          },
          {
            kind: "career",
            title: "Currículo PDF (PT-BR)",
            section: "ATS · 1 Página",
            url: "/resume/Luiz_Castilho_CV_PTBR.pdf",
          },
        ],
      };

    default: {
      const exhaustive: never = command;
      throw new Error(`Unhandled ConsoleCommandName: ${String(exhaustive)}`);
    }
  }
}
