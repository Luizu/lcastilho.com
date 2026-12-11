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
    readonly cvShort: string;
    readonly cvAriaLabel: string;
    readonly menuOpenLabel: string;
    readonly menuCloseLabel: string;
    readonly mobileNavAriaLabel: string;
  };
  readonly hero: {
    readonly name: string;
    readonly role: string;
    readonly bio: string;
    readonly ctaCases: string;
    readonly ctaContact: string;
  };
  readonly home: {
    readonly selectedWorkIndex: string;
    readonly selectedWorkTitle: string;
    readonly readCaseLabel: string;
    readonly otherCasesLabel: string;
    readonly viewAllCasesLabel: string;
    readonly aiWorkflowIndex: string;
    readonly aiWorkflowTitle: string;
    readonly aiWorkflowIntro: string;
    readonly aiWorkflowSteps: readonly {
      readonly step: string;
      readonly title: string;
      readonly description: string;
    }[];
    readonly experienceIndex: string;
    readonly experienceTitle: string;
    readonly experienceIntro: string;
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
    readonly readInOtherLocale: string;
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
    cvShort: "CV ↓",
    cvAriaLabel: "Download ATS Resume PDF (English)",
    menuOpenLabel: "Open navigation menu",
    menuCloseLabel: "Close navigation menu",
    mobileNavAriaLabel: "Mobile navigation",
  },
  hero: {
    name: "LUIZ CASTILHO",
    role: "Senior Full Stack & AI Engineer",
    bio: "6+ years building backend systems, web applications, and payment/logistics platforms in TypeScript, Node.js, Next.js, and PostgreSQL. Currently leading unified commerce and AI initiatives at Stefanini LATAM (NIU / Ri Happy).",
    ctaCases: "Read Cases ↓",
    ctaContact: "Contact",
  },
  home: {
    selectedWorkIndex: "01 / SELECTED WORK",
    selectedWorkTitle: "Production Case Studies",
    readCaseLabel: "Read case study →",
    otherCasesLabel: "MORE PRODUCTION CASES",
    viewAllCasesLabel: "View all cases →",
    aiWorkflowIndex: "02 / AI IN THE ENGINEERING WORKFLOW",
    aiWorkflowTitle: "How I Apply AI in Day-to-Day Engineering",
    aiWorkflowIntro:
      "I treat AI models as disciplined engineering tools backed by specs, strict types, and fast tests — both when shipping code and when putting LLM features into multi-tenant production.",
    aiWorkflowSteps: [
      {
        step: "01",
        title: "Spec-first decomposition",
        description:
          "Break ambiguous product requests into small, verifiable contracts (API schemas, database invariants, failure modes) before generating or writing implementation code.",
      },
      {
        step: "02",
        title: "Repo rules & guardrails",
        description:
          "Encode architectural conventions, strict TypeScript boundaries, and linter checks directly in the repository so generated diffs follow the same standards as human PRs.",
      },
      {
        step: "03",
        title: "Fast automated TDD & isolated suites",
        description:
          "Pair AI-assisted iteration with sub-minute SWC test runs and isolated ephemeral integration databases so regressions fail loudly before review.",
      },
      {
        step: "04",
        title: "Deterministic search & per-tenant caps",
        description:
          "In production, constrain LLM outputs to Zod-validated OpenSearch filters over live inventory with Redis token budgets and automatic lexical fallback.",
      },
    ],
    experienceIndex: "03 / EXPERIENCE",
    experienceTitle: "Where I've Worked",
    experienceIntro:
      "Remote-first engineering across retail commerce, fintech, education, and food-tech platforms.",
    fullAboutLink: "Full timeline & technical skills →",
    resumeEnLabel: "Resume PDF (EN) ↓",
    resumePtLabel: "Currículo PDF (PT-BR) ↓",
    recentPostsIndex: "04 / RECENT POSTS",
    recentPostsTitle: "Technical Writing",
    viewAllPostsLabel: "All articles →",
    readPostLabel: "Read article →",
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
    readInOtherLocale: "Ler este case em Português →",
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
    contactLabel: "Direct Contact",
    casesHeading: "Cases",
    siteHeading: "Site",
    rights: "Luiz Castilho · MIT Code · Personal Brand Reserved",
    remoteLabel: "Remote",
  },
};
