import type { Locale } from "@portfolio/content";
import type { CareerId } from "./career-identity";

export interface ExperienceEntry {
  readonly id: CareerId;
  readonly commitHash: string;
  readonly isHead?: boolean | undefined;
  readonly company: string;
  readonly client?: string | undefined;
  readonly role: string;
  readonly period: string;
  readonly location: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly stack: readonly string[];
}

export interface EducationEntry {
  readonly institution: string;
  readonly degree: string;
  readonly period: string;
  readonly location: string;
}

export interface SkillGroup {
  readonly category: string;
  readonly items: readonly string[];
}

export function getResumePdfPath(locale: Locale): string {
  switch (locale) {
    case "en":
      return "/resume/Luiz_Castilho_Resume_EN.pdf";
    case "pt-br":
      return "/resume/Luiz_Castilho_CV_PTBR.pdf";
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled locale: ${String(exhaustive)}`);
    }
  }
}

export function getExperienceTimeline(locale: Locale): readonly ExperienceEntry[] {
  switch (locale) {
    case "en":
      return [
        {
          commitHash: "a7f3c1e",
          isHead: true,
          id: "stefanini",
          company: "Stefanini LATAM",
          client: "NIU",
          role: "Senior Software Engineer",
          period: "Nov 2025 – Present",
          location: "Remote · Brazil",
          summary:
            "I built the logistics module for a retail platform that connects online sales with physical stores. I also worked on payment integrations and product search.",
          highlights: [
            "Added about 349,000 in-store orders to the online order history by connecting three services.",
            "Cut receipt printing latency from 155 ms to 39 ms. Fixed payment race conditions that had caused about 40 production errors a day, and stopped repeated calls to ePay.",
            "Cut CI time by 66% across 12,553 tests by switching to SWC and running suites in parallel with separate databases.",
            "Built a product search that uses AI to turn a shopper’s query into OpenSearch filters, with a spending cap for each retailer.",
          ],
          stack: ["TypeScript", "Fastify 5", "Next.js 15", "PostgreSQL", "Redis", "OpenSearch"],
        },
        {
          commitHash: "6e3b91d",
          id: "pecege",
          company: "Pecege",
          role: "Software Engineer & Tech Lead",
          period: "Jul 2022 – Oct 2025",
          location: "Remote · Brazil",
          summary:
            "I led the engineering team on an events platform and took its migration from Firebase to NestJS and PostgreSQL into production in three months.",
          highlights: [
            "Designed the relational schema and added composite indexes. Query performance improved by 40%.",
            "Moved the API in stages, comparing results from both systems before switching over.",
            "Mentored developers and worked with product to decide what the team would deliver first.",
          ],
          stack: ["NestJS", "PostgreSQL", "TypeScript", "Docker", "AWS"],
        },
        {
          commitHash: "4c10a8b",
          id: "funderpro",
          company: "FunderPro",
          role: "Software Engineer (Contract)",
          period: "Apr 2023 – Aug 2025",
          location: "Remote · Malta",
          summary: "I built an affiliate system and integrated services for a trading platform.",
          highlights: [
            "Built the system that linked referrals to affiliates using Node.js, TypeScript, and MongoDB.",
            "The team received 15% fewer bug reports after I refactored older modules and added regression tests.",
          ],
          stack: ["TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis"],
        },
        {
          commitHash: "2b8d4f0",
          id: "prte",
          company: "PRTE Tecnologia",
          client: "Leroy Merlin",
          role: "Software Engineer",
          period: "Feb 2022 – Jan 2023",
          location: "Remote · Brazil",
          summary:
            "I helped migrate the loyalty platform from a Rails monolith to Node.js services.",
          highlights: [
            "Used Debezium and Kafka to keep MongoDB in sync with changes in PostgreSQL.",
            "Designed event consumers to handle repeated and out-of-order updates.",
          ],
          stack: ["Node.js", "Apache Kafka", "Debezium CDC", "PostgreSQL", "MongoDB"],
        },
        {
          commitHash: "19e7c03",
          id: "tastefy",
          company: "Tastefy",
          role: "Full Stack Engineer",
          period: "Apr 2021 – Jul 2022",
          location: "Remote · Brazil",
          summary:
            "I built APIs and apps for a delivery platform with more than 50,000 active users.",
          highlights: [
            "Built Node.js APIs and worked on the web, mobile, and desktop apps for menus, orders, and delivery tracking.",
          ],
          stack: ["Node.js", "React", "TypeScript", "PostgreSQL"],
        },
      ];
    case "pt-br":
      return [
        {
          commitHash: "a7f3c1e",
          isHead: true,
          id: "stefanini",
          company: "Stefanini LATAM",
          client: "NIU",
          role: "Engenheiro de Software Sênior",
          period: "Nov 2025 – Atual",
          location: "Remoto · Brasil",
          summary:
            "Criei o módulo de logística de uma plataforma que conecta as vendas online às lojas físicas. Também trabalhei nas integrações de pagamento e na busca de produtos.",
          highlights: [
            "Integrei três serviços para incluir cerca de 349 mil pedidos feitos em loja no histórico online.",
            "Reduzi a latência de impressão no caixa de 155 ms para 39 ms. Corrigi problemas de concorrência nos pagamentos que causavam cerca de 40 erros por dia e parei as chamadas repetidas à ePay.",
            "Cortei 66% do tempo de CI dos 12.553 testes: troquei o compilador pelo SWC e rodei as suítes em paralelo, com bancos separados.",
            "Criei uma busca de produtos que usa IA para transformar o texto do cliente em filtros no OpenSearch, com limite de custo por varejista.",
          ],
          stack: ["TypeScript", "Fastify 5", "Next.js 15", "PostgreSQL", "Redis", "OpenSearch"],
        },
        {
          commitHash: "6e3b91d",
          id: "pecege",
          company: "Pecege",
          role: "Engenheiro de Software e Tech Lead",
          period: "Jul 2022 – Out 2025",
          location: "Remoto · Brasil",
          summary:
            "Liderei o time de engenharia da plataforma de eventos. A migração do Firebase para NestJS e PostgreSQL entrou no ar em três meses.",
          highlights: [
            "Modelei o banco relacional e adicionei índices compostos. O desempenho das consultas melhorou 40%.",
            "Migrei a API em etapas e comparei as respostas dos dois sistemas antes de concluir a troca.",
            "Orientei os desenvolvedores e defini com o time de produto o que entregar primeiro.",
          ],
          stack: ["NestJS", "PostgreSQL", "TypeScript", "Docker", "AWS"],
        },
        {
          commitHash: "4c10a8b",
          id: "funderpro",
          company: "FunderPro",
          role: "Engenheiro de Software (Contrato)",
          period: "Abr 2023 – Ago 2025",
          location: "Remoto · Malta",
          summary:
            "Criei um sistema de afiliados e integrei serviços para uma plataforma de trading.",
          highlights: [
            "Criei em Node.js, TypeScript e MongoDB o sistema que vinculava as indicações aos afiliados.",
            "O time recebeu 15% menos relatos de bugs depois que refatorei módulos antigos e adicionei testes de regressão.",
          ],
          stack: ["TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis"],
        },
        {
          commitHash: "2b8d4f0",
          id: "prte",
          company: "PRTE Tecnologia",
          client: "Leroy Merlin",
          role: "Engenheiro de Software",
          period: "Fev 2022 – Jan 2023",
          location: "Remoto · Brasil",
          summary:
            "Ajudei a migrar a plataforma de fidelidade do monólito Rails para serviços em Node.js.",
          highlights: [
            "Usei Debezium e Kafka para manter o MongoDB em dia com as alterações do PostgreSQL.",
            "Projetei os consumidores para lidar com eventos repetidos ou que chegavam fora de ordem.",
          ],
          stack: ["Node.js", "Apache Kafka", "Debezium CDC", "PostgreSQL", "MongoDB"],
        },
        {
          commitHash: "19e7c03",
          id: "tastefy",
          company: "Tastefy",
          role: "Engenheiro Full Stack",
          period: "Abr 2021 – Jul 2022",
          location: "Remoto · Brasil",
          summary:
            "Desenvolvi APIs e aplicativos para uma plataforma de delivery com mais de 50 mil usuários ativos.",
          highlights: [
            "Fiz APIs em Node.js e trabalhei nos apps web, mobile e desktop para cardápios, pedidos e acompanhamento das entregas.",
          ],
          stack: ["Node.js", "React", "TypeScript", "PostgreSQL"],
        },
      ];
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled locale: ${String(exhaustive)}`);
    }
  }
}

export function getEducation(locale: Locale): EducationEntry {
  switch (locale) {
    case "en":
      return {
        institution: "UniCesumar",
        degree: "B.Sc. in Software Engineering",
        period: "2020 – 2024",
        location: "Brazil",
      };
    case "pt-br":
      return {
        institution: "UniCesumar",
        degree: "Bacharelado em Engenharia de Software",
        period: "2020 – 2024",
        location: "Brasil",
      };
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled locale: ${String(exhaustive)}`);
    }
  }
}

export function getSkillGroups(locale: Locale): readonly SkillGroup[] {
  switch (locale) {
    case "en":
      return [
        {
          category: "Backend & Distributed Systems",
          items: [
            "TypeScript",
            "Node.js",
            "Fastify",
            "NestJS",
            "PostgreSQL",
            "Redis",
            "MongoDB",
            "RabbitMQ",
            "Apache Kafka",
            "Debezium CDC",
          ],
        },
        {
          category: "Frontend & Web Platforms",
          items: ["Next.js", "React", "Tailwind CSS", "Playwright", "Vitest", "Design Systems"],
        },
        {
          category: "AI Engineering & Search",
          items: [
            "OpenSearch",
            "LLM Tool Calling",
            "Structured Outputs (Zod)",
            "Per-Tenant Spend Caps",
            "BM25 & Hybrid Retrieval",
          ],
        },
        {
          category: "Infrastructure & Quality",
          items: [
            "AWS (RDS, ECS, S3, SQS)",
            "Docker",
            "GitHub Actions",
            "SWC Parallel CI",
            "Idempotent Webhooks",
          ],
        },
      ];
    case "pt-br":
      return [
        {
          category: "Backend e Sistemas Distribuídos",
          items: [
            "TypeScript",
            "Node.js",
            "Fastify",
            "NestJS",
            "PostgreSQL",
            "Redis",
            "MongoDB",
            "RabbitMQ",
            "Apache Kafka",
            "Debezium CDC",
          ],
        },
        {
          category: "Frontend e Aplicações Web",
          items: ["Next.js", "React", "Tailwind CSS", "Playwright", "Vitest", "Design Systems"],
        },
        {
          category: "Engenharia de IA e Busca",
          items: [
            "OpenSearch",
            "Tool Calling com LLMs",
            "Saídas Estruturadas (Zod)",
            "Teto de Custo por Tenant",
            "Busca BM25 e Híbrida",
          ],
        },
        {
          category: "Infraestrutura e Qualidade",
          items: [
            "AWS (RDS, ECS, S3, SQS)",
            "Docker",
            "GitHub Actions",
            "CI Paralelo com SWC",
            "Webhooks Idempotentes",
          ],
        },
      ];
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled locale: ${String(exhaustive)}`);
    }
  }
}
