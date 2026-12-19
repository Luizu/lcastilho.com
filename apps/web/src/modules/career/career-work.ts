import type { Locale } from "@portfolio/content";

type Localized = readonly [en: string, pt: string];
type Delivery = {
  readonly id: ArtKind;
  readonly title: Localized;
  readonly result: Localized;
  readonly description: Localized;
  readonly labels: Localized;
};

export type ArtKind =
  | "dispatch"
  | "receipt"
  | "history"
  | "search"
  | "pipeline"
  | "payments"
  | "schema"
  | "mentorship"
  | "rollback"
  | "ticket"
  | "referral"
  | "regression"
  | "trading"
  | "internal"
  | "services"
  | "stream"
  | "order"
  | "screens";

const card = (
  id: ArtKind,
  title: Localized,
  result: Localized,
  description: Localized,
  labels: Localized,
): Delivery => ({ id, title, result, description, labels });

const studios = {
  "Stefanini LATAM": {
    headline: ["From checkout to the store floor.", "Do checkout ao chão de loja."],
    work: [
      card(
        "dispatch",
        ["Dispatch & freight", "Despacho e frete"],
        ["3 → 1", "3 → 1"],
        [
          "Turned three manual dispatch steps into one action that can be retried safely. Operations can update freight rules without a deploy.",
          "Troquei três etapas manuais por uma ação que permite repetir o despacho sem duplicar o envio. A operação passou a mudar o frete sem deploy.",
        ],
        ["Manual steps|Single dispatch", "Etapas manuais|Despacho único"],
      ),
      card(
        "receipt",
        ["Receipt printing", "Impressão no PDV"],
        ["155 → 39 ms", "155 → 39 ms"],
        [
          "Cut the time to print a receipt at the point of sale from 155 to 39 milliseconds.",
          "Reduzi o tempo de impressão do cupom no caixa de 155 para 39 milissegundos.",
        ],
        ["Before|After", "Antes|Depois"],
      ),
      card(
        "history",
        ["Order history", "Histórico de pedidos"],
        ["~349k", "~349 mil"],
        [
          "Joined roughly 349,000 existing in-store orders with online purchase history across three services.",
          "Unifiquei cerca de 349 mil pedidos já feitos em lojas físicas ao histórico online, cruzando três serviços.",
        ],
        ["In-store|Online|One history", "Loja física|Loja online|Histórico único"],
      ),
      card(
        "search",
        ["Catalog search with AI", "Busca de catálogo com IA"],
        ["Per tenant", "Por cliente"],
        [
          "Built product search that turns a request into OpenSearch filters, with fallbacks and a spend cap for each tenant.",
          "Construí uma busca que transforma o pedido do usuário em filtros do OpenSearch, com alternativas quando faltam resultados e teto de custo por cliente.",
        ],
        ["Request|Catalog filters|Results", "Pedido|Filtros do catálogo|Resultados"],
      ),
      card(
        "pipeline",
        ["Integration testing", "Testes de integração"],
        ["−66%", "−66%"],
        [
          "Cut CI from 1h 51m to 38m across 12,553 tests with SWC, parallel suites and isolated databases.",
          "Cortei o tempo de CI de 1h51 para 38 min em 12.553 testes com SWC, suítes paralelas e bancos isolados.",
        ],
        ["111 min|38 min", "111 min|38 min"],
      ),
      card(
        "payments",
        ["Gift-card processing", "Processamento de gift cards"],
        ["One event", "Um evento"],
        [
          "Deduplicated gift-card operations in the queue, so retries no longer flood the payment provider.",
          "Eliminei operações duplicadas de gift card na fila, evitando que novas tentativas sobrecarregassem o provedor.",
        ],
        ["Duplicate attempts|Queue|Provider", "Tentativas repetidas|Fila|Provedor"],
      ),
    ],
  },
  Pecege: {
    headline: ["A new foundation, built with the team.", "Uma nova base, construída com o time."],
    work: [
      card(
        "schema",
        ["API and database migration", "Migração de API e banco"],
        ["+40%", "+40%"],
        [
          "Led the move from Firebase to NestJS and PostgreSQL and designed the relational model. Query performance improved by 40%.",
          "Liderei a migração do Firebase para NestJS e PostgreSQL e modelei o banco relacional. O desempenho das consultas melhorou 40%.",
        ],
        ["Firebase documents|PostgreSQL schema", "Documentos Firebase|Modelo PostgreSQL"],
      ),
      card(
        "mentorship",
        ["Technical leadership", "Liderança técnica"],
        ["3 months", "3 meses"],
        [
          "Planned migration milestones, mentored developers and aligned priorities with product. The new API shipped in three months.",
          "Organizei as entregas da migração, mentorei desenvolvedores e alinhei prioridades com produto. A nova API entrou no ar em três meses.",
        ],
        ["Priorities|Mentoring|Release", "Prioridades|Mentoria|Entrega"],
      ),
      card(
        "rollback",
        ["Infrastructure", "Infraestrutura"],
        ["AWS + Docker", "AWS + Docker"],
        [
          "Configured the team's environments and rollback flows when there was no dedicated infrastructure team.",
          "Configurei os ambientes e os fluxos de rollback quando não havia uma equipe de infraestrutura dedicada.",
        ],
        ["Deployment|Rollback", "Publicação|Rollback"],
      ),
      card(
        "ticket",
        ["Event platform", "Plataforma de eventos"],
        ["Dashboard + portal", "Painel + portal"],
        [
          "Built the organizer dashboard and the public ticketing portal, with React/Vite and Next.js.",
          "Construí o painel de organizadores em React/Vite e o portal de ingressos em Next.js.",
        ],
        ["Organizer dashboard|Ticketing", "Painel do organizador|Ingressos"],
      ),
    ],
  },
  FunderPro: {
    headline: ["Affiliate and trading systems.", "Sistemas de afiliados e trading."],
    work: [
      card(
        "referral",
        ["Affiliate platform", "Plataforma de afiliados"],
        ["Attribution", "Atribuição"],
        [
          "Built the affiliate attribution system from scratch with Node.js, TypeScript and MongoDB.",
          "Construí do zero o sistema de atribuição de afiliados com Node.js, TypeScript e MongoDB.",
        ],
        ["Referral|Attribution", "Indicação|Atribuição"],
      ),
      card(
        "regression",
        ["Legacy refactoring", "Refatoração de legado"],
        ["−15%", "−15%"],
        [
          "Refactored legacy modules with stricter TypeScript contracts and regression tests, reducing bug reports by 15%.",
          "Refatorei módulos legados com contratos TypeScript mais estritos e testes de regressão, reduzindo relatos de bugs em 15%.",
        ],
        ["Legacy module|Regression checks", "Módulo legado|Testes de regressão"],
      ),
      card(
        "trading",
        ["Trading data", "Dados de trading"],
        ["REST APIs", "APIs REST"],
        [
          "Built REST endpoints for cryptocurrency trade data.",
          "Construí endpoints REST para consulta de dados de negociação de criptoativos.",
        ],
        ["Trade data|REST response", "Dados de negociação|Resposta REST"],
      ),
      card(
        "internal",
        ["Trading platform", "Plataforma de trading"],
        ["Integrations", "Integrações"],
        [
          "Integrated internal services used by the trading platform.",
          "Integrei serviços internos usados pela plataforma de trading.",
        ],
        ["Internal services|Trading platform", "Serviços internos|Plataforma de trading"],
      ),
    ],
  },
  "PRTE Tecnologia": {
    headline: ["A loyalty platform beyond the monolith.", "Fidelidade além do monólito."],
    work: [
      card(
        "services",
        ["Modernizing the loyalty platform", "Modernização da plataforma de fidelidade"],
        ["Rails → Node.js", "Rails → Node.js"],
        [
          "Helped migrate the legacy Ruby on Rails loyalty platform to Node.js microservices.",
          "Ajudei a migrar a plataforma de fidelidade do legado em Ruby on Rails para microsserviços em Node.js.",
        ],
        ["Rails monolith|Node.js services", "Monólito Rails|Serviços Node.js"],
      ),
      card(
        "stream",
        ["Real-time synchronization", "Sincronização em tempo real"],
        ["Debezium + Kafka", "Debezium + Kafka"],
        [
          "Implemented real-time PostgreSQL to MongoDB synchronization with Debezium and Apache Kafka.",
          "Implementei a sincronização em tempo real do PostgreSQL para o MongoDB com Debezium e Apache Kafka.",
        ],
        ["PostgreSQL|Change feed|MongoDB", "PostgreSQL|Fluxo de mudanças|MongoDB"],
      ),
    ],
  },
  Tastefy: {
    headline: ["Software for food delivery.", "Software para delivery."],
    work: [
      card(
        "order",
        ["Menu and order APIs", "APIs de cardápio e pedidos"],
        ["50,000+", "50.000+"],
        [
          "Built Node.js APIs for menus, orders and delivery updates on a platform with over 50,000 active users.",
          "Desenvolvi APIs Node.js para cardápios, pedidos e acompanhamento de entregas em uma plataforma com mais de 50 mil usuários ativos.",
        ],
        ["Menu|Order|Delivery", "Cardápio|Pedido|Entrega"],
      ),
      card(
        "screens",
        ["Applications", "Aplicações"],
        ["Web, mobile, desktop", "Web, mobile e desktop"],
        [
          "Shipped features across a React web app, React Native mobile and Electron desktop.",
          "Entreguei funcionalidades na web com React, no mobile com React Native e no desktop com Electron.",
        ],
        ["Web|Mobile|Desktop", "Web|Mobile|Desktop"],
      ),
    ],
  },
} as const satisfies Record<
  string,
  { readonly headline: Localized; readonly work: readonly Delivery[] }
>;

export function getCareerWork(company: string, locale: Locale) {
  const item = studios[company as keyof typeof studios];
  if (!item) return undefined;
  const n = locale === "en" ? 0 : 1;
  return {
    headline: item.headline[n],
    work: item.work.map(({ id, title, result, description, labels }) => ({
      id,
      title: title[n],
      result: result[n],
      description: description[n],
      labels: labels[n].split("|"),
    })),
  };
}
