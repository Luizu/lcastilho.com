import type { Dictionary } from "./en";

export const ptBrDictionary: Dictionary = {
  localeLabel: "PT-BR",
  switchLocaleLabel: "Mudar para Inglês (EN)",
  themeDarkLabel: "Mudar para tema escuro",
  themeLightLabel: "Mudar para tema claro",
  nav: {
    home: "Início",
    cases: "Cases",
    blog: "Blog",
    about: "Sobre",
    cvShort: "CV ↓",
    cvAriaLabel: "Baixar Currículo ATS em PDF (Português)",
    menuOpenLabel: "Abrir menu de navegação",
    menuCloseLabel: "Fechar menu de navegação",
    mobileNavAriaLabel: "Navegação mobile",
  },
  hero: {
    name: "LUIZ CASTILHO",
    role: "Engenheiro Full Stack Sênior & IA",
    bio: "Mais de 6 anos construindo backends, aplicações web e plataformas de pagamentos e logística com TypeScript, Node.js, Next.js e PostgreSQL. Hoje lidero entregas de comércio unificado e IA na Stefanini LATAM (NIU / Ri Happy).",
    ctaCases: "Ver Cases ↓",
    ctaAbout: "Sobre",
  },
  home: {
    selectedWorkIndex: "01 / TRABALHOS SELECIONADOS",
    selectedWorkTitle: "Cases de Produção",
    readCaseLabel: "Ler case completo →",
    otherCasesLabel: "OUTROS CASES EM PRODUÇÃO",
    viewAllCasesLabel: "Ver todos os cases →",
    aiWorkflowIndex: "02 / IA NO FLUXO DE ENGENHARIA",
    aiWorkflowTitle: "Como Aplico IA na Engenharia do Dia a Dia",
    aiWorkflowIntro:
      "Uso modelos de IA como ferramenta disciplinada apoiada em especificações, tipagem estrita e testes rápidos — tanto no desenvolvimento quanto em recursos de IA em produção multi-tenant.",
    aiWorkflowSteps: [
      {
        step: "01",
        title: "Decomposição orientada a spec",
        description:
          "Quebro demandas ambíguas em contratos pequenos e verificáveis (schemas de API, invariantes de banco e cenários de falha) antes de escrever ou gerar código.",
      },
      {
        step: "02",
        title: "Regras de repositório e guardrails",
        description:
          "Deixo convenções arquiteturais, limites de TypeScript e validações de lint versionados no repositório para que qualquer diff siga o mesmo padrão de PRs humanos.",
      },
      {
        step: "03",
        title: "TDD rápido e suítes isoladas",
        description:
          "Combino iteração assistida por IA com testes paralelos em SWC e bancos de integração efêmeros isolados para capturar regressões antes do review.",
      },
      {
        step: "04",
        title: "Filtros determinísticos e teto de custo",
        description:
          "Em produção, restrinjo saídas de LLM a filtros estruturados validados com Zod sobre o OpenSearch, com orçamento por tenant no Redis e fallback lexical automático.",
      },
    ],
    experienceIndex: "03 / EXPERIÊNCIA",
    experienceTitle: "Por Onde Passei",
    experienceIntro:
      "Atuação remota construindo sistemas para varejo omnicanal, fintech, educação e food-tech.",
    fullAboutLink: "Linha do tempo completa e stack técnica →",
    resumeEnLabel: "Resume PDF (EN) ↓",
    resumePtLabel: "Currículo PDF (PT-BR) ↓",
    recentPostsIndex: "04 / ARTIGOS RECENTES",
    recentPostsTitle: "Artigos Técnicos",
    viewAllPostsLabel: "Todos os artigos →",
    readPostLabel: "Ler artigo →",
  },
  blogPage: {
    indexLabel: "BLOG TÉCNICO",
    title: "Notas de Engenharia e Deep Dives",
    subtitle:
      "Artigos práticos sobre concorrência em backend, sistemas distribuídos, trade-offs de arquitetura e TypeScript em produção.",
    tagFiltersAriaLabel: "Filtrar artigos por tag",
    allTagsLabel: "Todos",
    emptyTagState: "Nenhum artigo encontrado para esta tag.",
    backToBlog: "← Todos os artigos",
    readInOtherLocale: "Read this article in English →",
    tocTitle: "Neste artigo",
    minReadSuffix: "min de leitura",
    adjacentPostsAriaLabel: "Artigos adjacentes",
    previousPostLabel: "← Mais recente",
    nextPostLabel: "Mais antigo →",
  },
  codeBlock: {
    copyLabel: "Copiar",
    copiedLabel: "Copiado",
  },
  casesPage: {
    indexLabel: "CASES DE PRODUÇÃO",
    title: "Cases de Engenharia",
    subtitle:
      "Problemas reais, trade-offs arquiteturais e resultados mensurados em produção nas áreas de comércio, pagamentos, busca e migrações de backend.",
    backToCases: "← Todos os cases",
    stackLabel: "Stack",
    companyLabel: "Empresa",
    roleLabel: "Cargo",
    periodLabel: "Período",
    readInOtherLocale: "Read this case in English →",
  },
  aboutPage: {
    indexLabel: "SOBRE",
    title: "Luiz Castilho",
    intro:
      "Engenheiro Full Stack Sênior e IA em Vila Velha, ES (remoto). Foco em confiabilidade de backend, orquestração de pagamentos e logística, arquitetura web e IA aplicada em produção.",
    experienceHeading: "Trajetória Profissional",
    skillsHeading: "Stack Técnica",
    educationHeading: "Formação Acadêmica",
    resumeHeading: "Currículos ATS",
    resumeNote: "PDFs de página única formatados para sistemas de triagem ATS.",
  },
  footer: {
    contactLabel: "Contato Direto",
    casesHeading: "Cases",
    siteHeading: "Site",
    rights: "Luiz Castilho · Código MIT · Marca Pessoal Reservada",
    remoteLabel: "Remoto",
  },
};
