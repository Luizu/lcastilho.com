import type { Locale } from "@portfolio/content";

export interface ExperienceEntry {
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
          company: "Stefanini LATAM",
          client: "NIU / Ri Happy",
          role: "Senior Software Engineer",
          period: "Nov 2025 – Present",
          location: "Remote · Brazil",
          summary:
            "Building unified commerce, multi-provider payments, POS concurrency fixes, and AI product discovery across six TypeScript/Node.js/Next.js repositories.",
          highlights: [
            "Unified ~349,000 in-store orders with online history across 3 services using cursor pagination and per-service fallbacks.",
            "Cut POS receipt print latency from 155ms to 39ms (-75%), stopped a ~500-request ePay retry storm, and eliminated ~40 daily production race errors.",
            "Reduced CI runtime by 66% across 12,553 tests using SWC and parallel isolated databases.",
            "Built Fastify + OpenSearch AI product discovery with deterministic structured filters and per-tenant spend caps.",
          ],
          stack: ["TypeScript", "Fastify 5", "Next.js 15", "PostgreSQL", "Redis", "OpenSearch"],
        },
        {
          commitHash: "6e3b91d",
          company: "Pecege",
          role: "Software Engineer & Tech Lead",
          period: "Jul 2022 – Oct 2025",
          location: "Remote · Brazil",
          summary:
            "Led an engineering team modernizing core academic and student-portal backends from Firebase to NestJS and PostgreSQL.",
          highlights: [
            "Improved query performance by 40% via normalized relational modeling and targeted composite indexes.",
            "Executed incremental zero-downtime strangler migration with dual-read verification.",
            "Owned architecture reviews, code quality standards, and CI reliability for the squad.",
          ],
          stack: ["NestJS", "PostgreSQL", "TypeScript", "Docker", "AWS"],
        },
        {
          commitHash: "4c10a8b",
          company: "FunderPro",
          role: "Software Engineer (Contract)",
          period: "Apr 2023 – Aug 2025",
          location: "Remote · Malta",
          summary:
            "Built and maintained high-reliability acquisition, affiliate attribution, and trading platform web services.",
          highlights: [
            "Built an affiliate attribution system from scratch using Node.js, TypeScript, and MongoDB.",
            "Reduced production defects by 15% through stricter TypeScript contracts and automated regression tests.",
          ],
          stack: ["TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis"],
        },
        {
          commitHash: "2b8d4f0",
          company: "PRTE Tecnologia",
          client: "Leroy Merlin",
          role: "Software Engineer",
          period: "Feb 2022 – Jan 2023",
          location: "Remote · Brazil",
          summary:
            "Decomposed legacy Ruby on Rails services into Node.js microservices backed by real-time CDC pipelines.",
          highlights: [
            "Implemented PostgreSQL-to-MongoDB real-time synchronization using Debezium and Apache Kafka.",
            "Built idempotent event projections resistant to out-of-order replays.",
          ],
          stack: ["Node.js", "Apache Kafka", "Debezium CDC", "PostgreSQL", "MongoDB"],
        },
        {
          commitHash: "19e7c03",
          company: "Tastefy",
          role: "Full Stack Engineer",
          period: "Apr 2021 – Jul 2022",
          location: "Remote · Brazil",
          summary:
            "Developed consumer web and backend features for a food-tech platform serving 50,000+ active users.",
          highlights: [
            "Delivered Node.js APIs and React frontends handling high-frequency menu, order, and delivery updates.",
          ],
          stack: ["Node.js", "React", "TypeScript", "PostgreSQL"],
        },
      ];
    case "pt-br":
      return [
        {
          commitHash: "a7f3c1e",
          isHead: true,
          company: "Stefanini LATAM",
          client: "NIU / Ri Happy",
          role: "Engenheiro de Software Sênior",
          period: "Nov 2025 – Atual",
          location: "Remoto · Brasil",
          summary:
            "Atuação em comércio unificado, pagamentos multi-provedor, concorrência no PDV e busca com IA em seis repositórios TypeScript/Node.js/Next.js.",
          highlights: [
            "Unifiquei ~349 mil pedidos físicos ao histórico online entre 3 serviços usando paginação por cursor e fallback por fonte.",
            "Reduzi a latência de impressão no PDV de 155ms para 39ms (-75%), encerrei tempestade de ~500 retries na ePay e zerei ~40 erros diários de race.",
            "Cortei 66% do tempo de CI em 12.553 testes com SWC e bancos paralelos isolados.",
            "Construí busca de descoberta com IA em Fastify + OpenSearch usando filtros determinísticos e teto de custo por tenant.",
          ],
          stack: ["TypeScript", "Fastify 5", "Next.js 15", "PostgreSQL", "Redis", "OpenSearch"],
        },
        {
          commitHash: "6e3b91d",
          company: "Pecege",
          role: "Engenheiro de Software e Tech Lead",
          period: "Jul 2022 – Out 2025",
          location: "Remoto · Brasil",
          summary:
            "Liderei uma equipe de engenharia na modernização dos backends acadêmicos de Firebase para NestJS e PostgreSQL.",
          highlights: [
            "Ganho de 40% na performance de queries com modelagem relacional normalizada e índices compostos.",
            "Migração incremental sem downtime no padrão strangler com scripts de validação em leitura dupla.",
            "Responsável por revisões arquiteturais, padrões de código e estabilidade de CI do squad.",
          ],
          stack: ["NestJS", "PostgreSQL", "TypeScript", "Docker", "AWS"],
        },
        {
          commitHash: "4c10a8b",
          company: "FunderPro",
          role: "Engenheiro de Software (Contrato)",
          period: "Abr 2023 – Ago 2025",
          location: "Remoto · Malta",
          summary:
            "Desenvolvimento de sistemas web de alta confiabilidade para aquisição, atribuição de afiliados e plataforma de trading.",
          highlights: [
            "Construí um sistema de atribuição de afiliados do zero com Node.js, TypeScript e MongoDB.",
            "Reduzi bugs em produção em 15% com contratos TypeScript mais rígidos e testes automatizados de regressão.",
          ],
          stack: ["TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis"],
        },
        {
          commitHash: "2b8d4f0",
          company: "PRTE Tecnologia",
          client: "Leroy Merlin",
          role: "Engenheiro de Software",
          period: "Fev 2022 – Jan 2023",
          location: "Remoto · Brasil",
          summary:
            "Decomposição de serviços legados em Ruby on Rails para microsserviços Node.js com pipelines CDC em tempo real.",
          highlights: [
            "Implementei sincronização PostgreSQL → MongoDB em tempo real usando Debezium e Apache Kafka.",
            "Projetei consumidores idempotentes resilientes a replays fora de ordem.",
          ],
          stack: ["Node.js", "Apache Kafka", "Debezium CDC", "PostgreSQL", "MongoDB"],
        },
        {
          commitHash: "19e7c03",
          company: "Tastefy",
          role: "Engenheiro Full Stack",
          period: "Abr 2021 – Jul 2022",
          location: "Remoto · Brasil",
          summary:
            "Desenvolvimento de APIs e interfaces web para plataforma de food-tech com mais de 50 mil usuários ativos.",
          highlights: [
            "Entreguei APIs Node.js e frontends React para cardápios, pedidos e acompanhamento de entrega.",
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
