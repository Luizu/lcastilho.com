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
    headline: ["Store and online commerce", "Comércio físico e online"],
    // Blog frontmatter translation keys are stable across localized titles and slugs.
    relatedPosts: ["postgres-race-conditions-retry-storms"],
    work: [
      card(
        "dispatch",
        ["Freight and dispatch", "Frete e despacho"],
        ["3 → 1", "3 → 1"],
        [
          "I made dispatch safe to retry without sending a second shipment. Operations could also update freight rules without waiting for a release.",
          "Passei a permitir novas tentativas de despacho sem duplicar o envio. A operação também pôde mudar as regras de frete sem esperar um deploy.",
        ],
        ["Manual steps|Single dispatch", "Etapas manuais|Despacho único"],
      ),
      card(
        "receipt",
        ["Receipt printing", "Impressão de cupons"],
        ["155 → 39 ms", "155 → 39 ms"],
        [
          "I cut the time the checkout system took to print a receipt for the customer.",
          "Reduzi o tempo que o sistema do caixa levava para imprimir o cupom do cliente.",
        ],
        ["Before|After", "Antes|Depois"],
      ),
      card(
        "history",
        ["Purchase history", "Histórico de compras"],
        ["~349k", "~349 mil"],
        [
          "I connected three services to show existing store purchases alongside online orders in one history.",
          "Integrei três serviços para mostrar as compras que já tinham sido feitas em loja junto com os pedidos online.",
        ],
        ["In-store|Online|One history", "Loja física|Loja online|Histórico único"],
      ),
      card(
        "search",
        ["Product search", "Busca de produtos"],
        ["Per retailer", "Por varejista"],
        [
          "I used AI to turn shoppers’ requests into OpenSearch filters, with a spending cap per tenant and a fallback when no products matched.",
          "Usei IA para transformar o que o cliente digitava em filtros do OpenSearch, com um teto de gasto por varejista e uma saída quando a busca não encontrava produtos.",
        ],
        ["Request|Catalog filters|Results", "Pedido|Filtros do catálogo|Resultados"],
      ),
      card(
        "pipeline",
        ["CI tests", "Testes no CI"],
        ["−66%", "−66%"],
        [
          "I split 12,553 tests into parallel suites with separate databases and switched to SWC. CI went from 1h 51m to 38 minutes.",
          "Dividi 12.553 testes em suítes paralelas com bancos separados e troquei o compilador pelo SWC. O CI caiu de 1h51 para 38 minutos.",
        ],
        ["111 min|38 min", "111 min|38 min"],
      ),
      card(
        "payments",
        ["Gift cards", "Gift cards"],
        ["One event", "Um evento"],
        [
          "If a gift-card operation was already queued, I skipped the duplicate instead of contacting the payment provider again.",
          "Se uma operação de gift card já estava na fila, descartei a repetição em vez de chamar o provedor de pagamento de novo.",
        ],
        ["Duplicate attempts|Queue|Provider", "Tentativas repetidas|Fila|Provedor"],
      ),
    ],
  },
  Pecege: {
    headline: ["Events platform", "Plataforma de eventos"],
    work: [
      card(
        "schema",
        ["API and database migration", "Migração de API e banco"],
        ["+40%", "+40%"],
        [
          "I designed the database and led the move from Firebase to NestJS and PostgreSQL. Queries ran faster afterward.",
          "Modelei o banco e liderei a migração do Firebase para NestJS e PostgreSQL. As consultas ficaram mais rápidas.",
        ],
        ["Firebase documents|PostgreSQL schema", "Documentos Firebase|Modelo PostgreSQL"],
      ),
      card(
        "mentorship",
        ["Technical leadership", "Liderança técnica"],
        ["3 months", "3 meses"],
        [
          "I mentored developers, agreed with product on what to ship first, and kept the new API rollout on schedule.",
          "Mentorei desenvolvedores, combinei com produto o que entregar primeiro e coloquei a nova API no ar no prazo.",
        ],
        ["Priorities|Mentoring|Release", "Prioridades|Mentoria|Entrega"],
      ),
      card(
        "rollback",
        ["Deploys and rollback", "Deploy e rollback"],
        ["AWS + Docker", "AWS + Docker"],
        [
          "Without a dedicated infrastructure team, I set up the environments and gave developers a way to roll back a release.",
          "Como não havia um time de infraestrutura, configurei os ambientes e deixei pronto o caminho para voltar à versão anterior.",
        ],
        ["Deployment|Rollback", "Publicação|Rollback"],
      ),
      card(
        "ticket",
        ["Event organizer tools", "Ferramentas para eventos"],
        ["Dashboard + portal", "Painel + portal"],
        [
          "I built the dashboard for event organizers in React/Vite and the public ticketing site in Next.js.",
          "Construí o painel dos organizadores em React/Vite e o site de venda de ingressos em Next.js.",
        ],
        ["Organizer dashboard|Ticketing", "Painel do organizador|Ingressos"],
      ),
    ],
  },
  FunderPro: {
    headline: ["Affiliates and trading platform", "Afiliados e plataforma de trading"],
    work: [
      card(
        "referral",
        ["Affiliate platform", "Plataforma de afiliados"],
        ["Attribution", "Atribuição"],
        [
          "I built the system for tracing referrals back to an affiliate, using Node.js, TypeScript, and MongoDB.",
          "Construí o sistema que identifica de qual afiliado veio uma indicação, usando Node.js, TypeScript e MongoDB.",
        ],
        ["Referral|Attribution", "Indicação|Atribuição"],
      ),
      card(
        "regression",
        ["Legacy refactoring", "Refatoração de legado"],
        ["−15%", "−15%"],
        [
          "I tightened the TypeScript contracts in older modules and added regression tests. Bug reports went down.",
          "Reforcei os tipos dos módulos legados e adicionei testes de regressão. O time passou a receber menos relatos de bugs.",
        ],
        ["Legacy module|Regression checks", "Módulo legado|Testes de regressão"],
      ),
      card(
        "trading",
        ["Trading data", "Dados de trading"],
        ["REST APIs", "APIs REST"],
        [
          "I added endpoints for retrieving cryptocurrency trade data.",
          "Criei endpoints para consultar dados de negociações de criptoativos.",
        ],
        ["Trade data|REST response", "Dados de negociação|Resposta REST"],
      ),
      card(
        "internal",
        ["Internal services", "Serviços internos"],
        ["Integrations", "Integrações"],
        [
          "I connected the internal services used by the trading platform.",
          "Conectei os serviços internos que a plataforma de trading precisava usar.",
        ],
        ["Internal services|Trading platform", "Serviços internos|Plataforma de trading"],
      ),
    ],
  },
  "PRTE Tecnologia": {
    headline: [
      "Microservices for the loyalty platform",
      "Microsserviços da plataforma de fidelidade",
    ],
    work: [
      card(
        "services",
        ["Moving off the monolith", "Migração do monólito"],
        ["Rails → Node.js", "Rails → Node.js"],
        [
          "I helped move the loyalty platform out of a Ruby on Rails monolith and into smaller services.",
          "Ajudei a separar a plataforma de fidelidade, que rodava em um monólito Ruby on Rails, em serviços menores.",
        ],
        ["Rails monolith|Node.js services", "Monólito Rails|Serviços Node.js"],
      ),
      card(
        "stream",
        ["Real-time data sync", "Dados sincronizados em tempo real"],
        ["Debezium + Kafka", "Debezium + Kafka"],
        [
          "I used change events from PostgreSQL to keep MongoDB in sync in real time.",
          "Passei a usar os eventos de alteração do PostgreSQL para manter o MongoDB sincronizado em tempo real.",
        ],
        ["PostgreSQL|Change feed|MongoDB", "PostgreSQL|Fluxo de mudanças|MongoDB"],
      ),
    ],
  },
  Tastefy: {
    headline: ["Food delivery, from API to app", "Pedidos de delivery, da API ao app"],
    work: [
      card(
        "order",
        ["Menus and orders", "Cardápios e pedidos"],
        ["50,000+", "50.000+"],
        [
          "I built Node.js APIs for menus, orders, and delivery tracking. The platform served more than 50,000 active users.",
          "Desenvolvi APIs em Node.js para cardápios, pedidos e acompanhamento de entregas. A plataforma tinha mais de 50 mil usuários ativos.",
        ],
        ["Menu|Order|Delivery", "Cardápio|Pedido|Entrega"],
      ),
      card(
        "screens",
        ["Client applications", "Aplicações para clientes"],
        ["Web, mobile, desktop", "Web, mobile e desktop"],
        [
          "I shipped features in React on the web, React Native on mobile, and Electron on desktop.",
          "Entreguei funcionalidades em React na web, React Native no celular e Electron no desktop.",
        ],
        ["Web|Mobile|Desktop", "Web|Mobile|Desktop"],
      ),
    ],
  },
} as const satisfies Record<
  string,
  {
    readonly headline: Localized;
    readonly relatedPosts?: readonly string[];
    readonly work: readonly Delivery[];
  }
>;

export function getCareerWork(company: string, locale: Locale) {
  const item = studios[company as keyof typeof studios];
  if (!item) return undefined;
  const n = locale === "en" ? 0 : 1;
  const relatedPosts: readonly string[] = "relatedPosts" in item ? item.relatedPosts : [];
  return {
    headline: item.headline[n],
    relatedPosts,
    work: item.work.map(({ id, title, result, description, labels }) => ({
      id,
      title: title[n],
      result: result[n],
      description: description[n],
      labels: labels[n].split("|"),
    })),
  };
}
