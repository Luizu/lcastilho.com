export interface HeroKpi {
  readonly value: string;
  readonly label: string;
  readonly accent?: boolean | undefined;
}

export interface Dictionary {
  readonly localeLabel: string;
  readonly switchLocaleLabel: string;
  readonly themeDarkLabel: string;
  readonly themeLightLabel: string;
  readonly assistantTriggerLabel: string;
  readonly nav: {
    readonly home: string;
    readonly cases: string;
    readonly blog: string;
    readonly about: string;
    readonly contact: string;
    readonly consoleShort: string;
    readonly consoleAriaLabel: string;
    readonly cvShort: string;
    readonly cvAriaLabel: string;
    readonly menuOpenLabel: string;
    readonly menuCloseLabel: string;
    readonly mobileNavAriaLabel: string;
  };
  readonly hero: {
    readonly availability: string;
    readonly name: string;
    readonly role: string;
    readonly roleHighlight: string;
    readonly roleContinuation: string;
    readonly bio: string;
    readonly ctaCases: string;
    readonly ctaResume: string;
    readonly ctaAskAi: string;
    readonly ctaContact: string;
    readonly locationLine: string;
    readonly alternateResumeLabel: string;
    readonly kpis: readonly HeroKpi[];
  };
  readonly home: {
    readonly selectedWorkIndex: string;
    readonly selectedWorkTitle: string;
    readonly selectedWorkSubtitle: string;
    readonly filterAll: string;
    readonly filterCommerce: string;
    readonly filterPayments: string;
    readonly filterAi: string;
    readonly filterCdc: string;
    readonly filterAriaLabel: string;
    readonly readCaseLabel: string;
    readonly otherCasesLabel: string;
    readonly viewAllCasesLabel: string;
    readonly aiWorkflowIndex: string;
    readonly aiWorkflowTitle: string;
    readonly aiWorkflowIntro: string;
    readonly aiTryConsoleLabel: string;
    readonly aiWorkflowSteps: readonly {
      readonly step: string;
      readonly tag: string;
      readonly title: string;
      readonly description: string;
    }[];
    readonly experienceIndex: string;
    readonly experienceTitle: string;
    readonly experienceIntro: string;
    readonly gitLogCommand: string;
    readonly fullAboutLink: string;
    readonly resumeEnLabel: string;
    readonly resumePtLabel: string;
    readonly recentPostsIndex: string;
    readonly recentPostsTitle: string;
    readonly viewAllPostsLabel: string;
    readonly readPostLabel: string;
  };
  readonly blogPage: {
    readonly indexLabel: string;
    readonly title: string;
    readonly subtitle: string;
    readonly tagFiltersAriaLabel: string;
    readonly allTagsLabel: string;
    readonly emptyTagState: string;
    readonly backToBlog: string;
    readonly readInOtherLocale: string;
    readonly tocTitle: string;
    readonly minReadSuffix: string;
    readonly adjacentPostsAriaLabel: string;
    readonly previousPostLabel: string;
    readonly nextPostLabel: string;
    readonly authorRole: string;
    readonly askAiTitle: string;
    readonly askAiBody: string;
    readonly askAiCta: string;
    readonly authorBioHeading: string;
    readonly authorBioBody: string;
    readonly hireContactCta: string;
  };
  readonly codeBlock: {
    readonly copyLabel: string;
    readonly copiedLabel: string;
  };
  readonly casesPage: {
    readonly indexLabel: string;
    readonly title: string;
    readonly subtitle: string;
    readonly backToCases: string;
    readonly stackLabel: string;
    readonly companyLabel: string;
    readonly roleLabel: string;
    readonly periodLabel: string;
    readonly statusProduction: string;
    readonly readInOtherLocale: string;
    readonly askAiCaseCta: string;
  };
  readonly aboutPage: {
    readonly indexLabel: string;
    readonly title: string;
    readonly intro: string;
    readonly experienceHeading: string;
    readonly skillsHeading: string;
    readonly educationHeading: string;
    readonly resumeHeading: string;
    readonly resumeNote: string;
  };
  readonly engagement: {
    readonly sectionAriaLabel: string;
    readonly viewsSingular: string;
    readonly viewsPlural: string;
    readonly reactions: {
      readonly insightful: string;
      readonly solid_arch: string;
      readonly useful: string;
    };
    readonly latencyPrefix: string;
  };
  readonly contactPage: {
    readonly indexLabel: string;
    readonly title: string;
    readonly subtitle: string;
    readonly directHeading: string;
    readonly directNote: string;
    readonly locationLabel: string;
    readonly form: {
      readonly nameLabel: string;
      readonly namePlaceholder: string;
      readonly emailLabel: string;
      readonly emailPlaceholder: string;
      readonly companyLabel: string;
      readonly companyPlaceholder: string;
      readonly roleContextLabel: string;
      readonly roleContextPlaceholder: string;
      readonly messageLabel: string;
      readonly messagePlaceholder: string;
      readonly optionalHint: string;
      readonly submitLabel: string;
      readonly submittingLabel: string;
      readonly successTitle: string;
      readonly successBody: string;
      readonly sendAnotherLabel: string;
      readonly errorValidation: string;
      readonly errorRateLimited: string;
      readonly errorProvider: string;
      readonly fieldErrors: {
        readonly name: string;
        readonly email: string;
        readonly message: string;
      };
    };
  };
  readonly footer: {
    readonly ctaKicker: string;
    readonly ctaTitle: string;
    readonly ctaBody: string;
    readonly ctaContact: string;
    readonly contactLabel: string;
    readonly casesHeading: string;
    readonly siteHeading: string;
    readonly rights: string;
    readonly remoteLabel: string;
  };
}

export const enDictionary: Dictionary = {
  localeLabel: "EN",
  switchLocaleLabel: "Switch to Portuguese (PT-BR)",
  themeDarkLabel: "Switch to dark theme",
  themeLightLabel: "Switch to light theme",
  assistantTriggerLabel: "Ask AI about my work →",
  nav: {
    home: "Home",
    cases: "Cases",
    blog: "Blog",
    about: "About",
    contact: "Contact",
    consoleShort: ">_ Console",
    consoleAriaLabel: "Open Engineering Console & AI Assistant",
    cvShort: "CV ↓",
    cvAriaLabel: "Download ATS Resume PDF (English)",
    menuOpenLabel: "Open navigation menu",
    menuCloseLabel: "Close navigation menu",
    mobileNavAriaLabel: "Mobile navigation",
  },
  hero: {
    availability: "Available for Senior / Staff roles · Remote Brazil & International",
    name: "Luiz Castilho",
    role: "Senior Full Stack & AI Engineer",
    roleHighlight: "Senior Full Stack & AI Engineer",
    roleContinuation:
      "designing distributed systems, payments, and unified commerce in production.",
    bio: "6+ years shipping end-to-end software in TypeScript, Node.js, Next.js, and PostgreSQL — from database concurrency and multi-provider payments to fast web interfaces and cost-capped production AI. Currently leading critical deliveries at Stefanini LATAM (NIU / Ri Happy).",
    ctaCases: "Explore cases ↓",
    ctaResume: "Download Resume (PDF) ↓",
    ctaAskAi: "Ask AI",
    ctaContact: "Get in touch →",
    locationLine: "Vila Velha, ES · UTC-3",
    alternateResumeLabel: "Currículo PT-BR (PDF) ↓",
    kpis: [
      {
        value: "349k+",
        label: "In-store & online orders unified with cursor pagination",
        accent: true,
      },
      {
        value: "-66%",
        label: "CI runtime across 12,553 tests using SWC & isolated DBs",
      },
      {
        value: "155 → 39ms",
        label: "75% latency cut on critical POS receipt printing",
      },
      {
        value: "~40 → 0",
        label: "Daily production race errors & ePay retry storms eliminated",
      },
    ],
  },
  home: {
    selectedWorkIndex: "01 / PRODUCTION CASE STUDIES",
    selectedWorkTitle: "Systems delivered under real constraints",
    selectedWorkSubtitle:
      "Business constraints, architectural trade-offs, and verified outcomes shipped to production.",
    filterAll: "All",
    filterCommerce: "Commerce & Logistics",
    filterPayments: "Payments & POS",
    filterAi: "AI & Search",
    filterCdc: "Migrations & CDC",
    filterAriaLabel: "Filter case studies by engineering domain",
    readCaseLabel: "Read case study →",
    otherCasesLabel: "MORE PRODUCTION CASES",
    viewAllCasesLabel: "View all cases →",
    aiWorkflowIndex: "02 / APPLIED AI ENGINEERING",
    aiWorkflowTitle: "How I ship software with AI without losing rigor",
    aiWorkflowIntro:
      "I treat AI models as disciplined engineering tools backed by specs, strict types, and fast tests — both in daily delivery velocity and in multi-tenant production features.",
    aiTryConsoleLabel: "Try Portfolio AI",
    aiWorkflowSteps: [
      {
        step: "01",
        tag: "SPEC-DRIVEN",
        title: "Contract-first decomposition",
        description:
          "Break ambiguous product requests into small, verifiable contracts (API schemas, database invariants, failure modes) before generating or writing implementation code.",
      },
      {
        step: "02",
        tag: "GUARDRAILS",
        title: "Versioned repository rules",
        description:
          "Encode architectural conventions, strict TypeScript boundaries, and linter checks directly in the repository so generated diffs follow the same standards as human PRs.",
      },
      {
        step: "03",
        tag: "FAST TDD",
        title: "Isolated suites & rapid feedback",
        description:
          "Pair AI-assisted iteration with sub-minute SWC test runs and isolated ephemeral integration databases so regressions fail loudly before review.",
      },
      {
        step: "04",
        tag: "PRODUCTION AI",
        title: "Deterministic filters & cost caps",
        description:
          "In production, constrain LLM outputs to Zod-validated OpenSearch filters over live inventory with per-tenant Redis budgets and automatic lexical fallback.",
      },
    ],
    experienceIndex: "03 / EXPERIENCE",
    experienceTitle: "Where I've shipped production software",
    experienceIntro:
      "Remote-first engineering across unified retail commerce, fintech, education, and food-tech platforms.",
    gitLogCommand: "$ git log --career --stat · 6+ years · 5 chapters",
    fullAboutLink: "Full timeline & technical stack →",
    resumeEnLabel: "Resume PDF (EN) ↓",
    resumePtLabel: "Currículo PDF (PT-BR) ↓",
    recentPostsIndex: "04 / RECENT POSTS",
    recentPostsTitle: "Engineering notes & deep dives",
    viewAllPostsLabel: "All articles →",
    readPostLabel: "Read →",
  },
  blogPage: {
    indexLabel: "TECHNICAL BLOG",
    title: "Engineering Notes & Deep Dives",
    subtitle:
      "Practical write-ups on backend concurrency, distributed systems, architecture trade-offs, and production TypeScript.",
    tagFiltersAriaLabel: "Filter articles by tag",
    allTagsLabel: "All",
    emptyTagState: "No articles found for this tag.",
    backToBlog: "← All articles",
    readInOtherLocale: "Ler este artigo em Português →",
    tocTitle: "On this page",
    minReadSuffix: "min read",
    adjacentPostsAriaLabel: "Adjacent articles",
    previousPostLabel: "← Newer",
    nextPostLabel: "Older →",
    authorRole: "Senior Full Stack & AI Engineer · Stefanini LATAM",
    askAiTitle: ">_ CONSOLE + AI",
    askAiBody:
      "Want to unpack a trade-off from this post or inspect related production case studies?",
    askAiCta: "Ask AI about this post →",
    authorBioHeading: "Written by Luiz Castilho",
    authorBioBody:
      "Senior Full Stack & AI Engineer building resilient TypeScript, Node.js, Next.js, and PostgreSQL systems in production.",
    hireContactCta: "Get in touch →",
  },
  codeBlock: {
    copyLabel: "Copy",
    copiedLabel: "Copied",
  },
  casesPage: {
    indexLabel: "CASE STUDIES",
    title: "Production Engineering Cases",
    subtitle:
      "Concrete problems, architectural trade-offs, and measured production outcomes across commerce, payments, search, and backend migrations.",
    backToCases: "← All cases",
    stackLabel: "Stack",
    companyLabel: "Company",
    roleLabel: "Role",
    periodLabel: "Period",
    statusProduction: "In production",
    readInOtherLocale: "Ler este case em Português →",
    askAiCaseCta: ">_ Ask AI about this case",
  },
  aboutPage: {
    indexLabel: "ABOUT",
    title: "Luiz Castilho",
    intro:
      "Senior Full Stack & AI Engineer based in Vila Velha, ES, Brazil (remote). Focused on backend reliability, payment and logistics orchestration, web architecture, and practical production AI.",
    experienceHeading: "Career Timeline",
    skillsHeading: "Technical Stack",
    educationHeading: "Education",
    resumeHeading: "ATS Resumes",
    resumeNote: "Single-page, ATS-friendly PDFs ready for recruiting pipelines.",
  },
  engagement: {
    sectionAriaLabel: "Article engagement",
    viewsSingular: "view",
    viewsPlural: "views",
    reactions: {
      insightful: "Insightful",
      solid_arch: "Solid Architecture",
      useful: "Useful",
    },
    latencyPrefix: "p50",
  },
  contactPage: {
    indexLabel: "CONTACT",
    title: "Start a Conversation",
    subtitle:
      "Hiring for a Senior / Staff Full Stack or AI Engineering role, or want to discuss distributed systems and architecture? Send a note directly — I reply within 24 hours.",
    directHeading: "Direct Channels",
    directNote: "Prefer email? Reach out directly or download my ATS-ready resume.",
    locationLabel: "Vila Velha, ES, Brazil · Remote (UTC-3)",
    form: {
      nameLabel: "Name",
      namePlaceholder: "Ana Silva",
      emailLabel: "Work Email",
      emailPlaceholder: "ana@company.com",
      companyLabel: "Company",
      companyPlaceholder: "Acme AI",
      roleContextLabel: "Role or Context",
      roleContextPlaceholder: "Senior / Staff Full Stack Engineer",
      messageLabel: "Message",
      messagePlaceholder:
        "Share a bit about the team, scope, stack, or engineering challenge you are hiring for.",
      optionalHint: "optional",
      submitLabel: "Send Message →",
      submittingLabel: "Sending...",
      successTitle: "Message received.",
      successBody: "Thanks for reaching out. I will reply to your email shortly.",
      sendAnotherLabel: "Send another message",
      errorValidation: "Please review the highlighted fields below.",
      errorRateLimited:
        "Too many messages sent recently. Please try again shortly or email me directly:",
      errorProvider: "Message delivery is temporarily unavailable. Please email me directly:",
      fieldErrors: {
        name: "Please enter at least 2 characters.",
        email: "Please enter a valid email address.",
        message: "Please write at least 10 characters.",
      },
    },
  },
  footer: {
    ctaKicker: "Next step",
    ctaTitle: "Let's talk about your team?",
    ctaBody:
      "I reply within 24h regarding Senior / Staff Full Stack, AI Engineering, or distributed systems roles.",
    ctaContact: "Send a message →",
    contactLabel: "Direct Contact",
    casesHeading: "Cases",
    siteHeading: "Site",
    rights: "Luiz Castilho · MIT Code · Personal Brand Reserved",
    remoteLabel: "Remote",
  },
};
