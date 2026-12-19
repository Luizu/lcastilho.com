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
    headline: ["White-label e-commerce", "E-commerce white-label"],
    // Blog frontmatter translation keys are stable across localized titles and slugs.
    relatedPosts: ["postgres-race-conditions-retry-storms"],
    work: [
      card(
        "dispatch",
        ["Logistics, from checkout to dispatch", "Logística do checkout ao despacho"],
        ["3 → 1", "3 → 1"],
        [
          "I built the logistics module from checkout to back office. Checkout split orders across stores based on polygon-defined service areas. Dispatch became a single action that staff could retry without a duplicate shipment.",
          "Construí o módulo logístico do checkout ao back-office. Os pedidos eram divididos entre lojas conforme as áreas de atendimento, definidas por polígonos. O despacho passou a ser uma ação só, que a loja podia repetir sem duplicar o envio.",
        ],
        ["Manual steps|Single dispatch", "Etapas manuais|Despacho único"],
      ),
      card(
        "receipt",
        ["Receipt printing", "Impressão de cupons"],
        ["155 → 39 ms", "155 → 39 ms"],
        [
          "I cut the time it took to print a customer's receipt at the register.",
          "Reduzi a espera pela impressão do cupom no caixa.",
        ],
        ["Before|After", "Antes|Depois"],
      ),
      card(
        "history",
        ["Purchase history", "Histórico de compras"],
        ["~349k", "~349 mil"],
        [
          "I connected three services so customers can see past purchases from physical stores alongside their online orders.",
          "Integrei três serviços para o cliente ver, no mesmo histórico, as compras que fez em loja e os pedidos que fez online.",
        ],
        ["In-store|Online|One history", "Loja física|Loja online|Histórico único"],
      ),
      card(
        "search",
        ["Product search", "Busca de produtos"],
        ["Per retailer", "Por varejista"],
        [
          "I built a search that turns shoppers’ words into catalog filters. Each retailer had its own spending cap, and the site could fall back to keyword search.",
          "Fiz uma busca que transforma o que o cliente digita em filtros do catálogo. Cada varejista tinha um limite de custo, e o site podia voltar à busca por palavras-chave.",
        ],
        ["Request|Catalog filters|Results", "Pedido|Filtros do catálogo|Resultados"],
      ),
      card(
        "pipeline",
        ["CI tests", "Testes no CI"],
        ["−66%", "−66%"],
        [
          "I switched to SWC and ran suites in parallel, each with its own database. The CI run for 12,553 tests went from 1 hour 51 minutes to 38 minutes.",
          "Troquei o compilador pelo SWC e passei a rodar as suítes em paralelo, cada uma com seu banco. A execução dos 12.553 testes no CI caiu de 1h51 para 38 minutos.",
        ],
        ["111 min|38 min", "111 min|38 min"],
      ),
      card(
        "payments",
        ["Gift cards", "Gift cards"],
        ["One event", "Um evento"],
        [
          "I changed gift-card processing so a request already in the queue wouldn't trigger another call to the provider.",
          "Mudei o processamento de vale-presente para não chamar o provedor de novo quando a operação já estava na fila.",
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
          "I designed the relational schema and led the move from Firebase to a NestJS API backed by PostgreSQL. Queries ran faster after the switch.",
          "Modelei o banco relacional e liderei a saída do Firebase para uma API em NestJS com PostgreSQL. As consultas ficaram mais rápidas depois da troca.",
        ],
        ["Firebase documents|PostgreSQL schema", "Documentos Firebase|Modelo PostgreSQL"],
      ),
      card(
        "mentorship",
        ["Technical leadership", "Liderança técnica"],
        ["3 months", "3 meses"],
        [
          "I worked with product to decide what to ship first and mentored developers during the migration. We put the new API into production in three months.",
          "Combinei com o time de produto o que entregar primeiro e orientei os desenvolvedores durante a migração. Em três meses, a nova API entrou no ar.",
        ],
        ["Priorities|Mentoring|Release", "Prioridades|Mentoria|Entrega"],
      ),
      card(
        "rollback",
        ["Deploys and rollback", "Deploy e rollback"],
        ["AWS + Docker", "AWS + Docker"],
        [
          "I set up AWS and Docker for the team, including a way to restore the previous version if a release went wrong.",
          "Configurei os ambientes com AWS e Docker e preparei o rollback para o time poder voltar à versão anterior se um deploy desse problema.",
        ],
        ["Deployment|Rollback", "Publicação|Rollback"],
      ),
      card(
        "ticket",
        ["Event organizer tools", "Ferramentas para eventos"],
        ["Dashboard + portal", "Painel + portal"],
        [
          "I built the dashboard organizers used to manage events, and a separate site where attendees could buy tickets.",
          "Criei um painel para os organizadores gerenciarem eventos e um site separado para o público comprar ingressos.",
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
          "I built the part of the platform that records referrals and credits them to the right affiliate.",
          "Criei o sistema que registra as indicações e identifica qual afiliado trouxe cada uma.",
        ],
        ["Referral|Attribution", "Indicação|Atribuição"],
      ),
      card(
        "regression",
        ["Legacy refactoring", "Refatoração de legado"],
        ["−15%", "−15%"],
        [
          "I tightened types in older modules and added regression tests. The team received 15% fewer bug reports.",
          "Revisei a tipagem dos módulos antigos e acrescentei testes de regressão. O time recebeu 15% menos relatos de bugs.",
        ],
        ["Legacy module|Regression checks", "Módulo legado|Testes de regressão"],
      ),
      card(
        "trading",
        ["Trading data", "Dados de trading"],
        ["REST APIs", "APIs REST"],
        [
          "I built API endpoints to look up cryptocurrency trades.",
          "Criei endpoints para consultar operações com criptoativos.",
        ],
        ["Trade data|REST response", "Dados de negociação|Resposta REST"],
      ),
      card(
        "internal",
        ["Internal services", "Serviços internos"],
        ["Integrations", "Integrações"],
        [
          "I integrated internal services with the trading platform.",
          "Integrei serviços internos à plataforma de trading.",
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
          "I helped move the loyalty platform from the Rails monolith to Node.js services.",
          "Ajudei a migrar a plataforma de fidelidade do monólito Rails para serviços em Node.js.",
        ],
        ["Rails monolith|Node.js services", "Monólito Rails|Serviços Node.js"],
      ),
      card(
        "stream",
        ["Real-time data sync", "Dados sincronizados em tempo real"],
        ["Debezium + Kafka", "Debezium + Kafka"],
        [
          "I used Debezium and Kafka to carry PostgreSQL changes over to MongoDB in real time.",
          "Usei Debezium e Kafka para levar as alterações do PostgreSQL ao MongoDB em tempo real.",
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
          "I built the APIs that delivery brands used to show menus, take orders, and track deliveries. The platform served more than 50,000 active users.",
          "Fiz as APIs que as marcas usavam para mostrar cardápios, receber pedidos e acompanhar entregas. A plataforma atendia mais de 50 mil usuários ativos.",
        ],
        ["Menu|Order|Delivery", "Cardápio|Pedido|Entrega"],
      ),
      card(
        "screens",
        ["Client applications", "Aplicações para clientes"],
        ["Web, mobile, desktop", "Web, mobile e desktop"],
        [
          "I built features for the delivery platform on web, mobile, and desktop using React, React Native, and Electron.",
          "Implementei funcionalidades da plataforma de delivery na web com React, no celular com React Native e no desktop com Electron.",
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
