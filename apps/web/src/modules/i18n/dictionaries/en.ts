export interface Dictionary {
  readonly localeLabel: string;
  readonly switchLocaleLabel: string;
  readonly themeDarkLabel: string;
  readonly themeLightLabel: string;
  readonly nav: {
    readonly home: string;
    readonly cases: string;
    readonly blog: string;
    readonly about: string;
    readonly contact: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly ctaCases: string;
    readonly ctaResume: string;
  };
  readonly metrics: {
    readonly ordersLabel: string;
    readonly ordersDetail: string;
    readonly ciLabel: string;
    readonly ciDetail: string;
    readonly latencyLabel: string;
    readonly latencyDetail: string;
  };
  readonly footer: {
    readonly rights: string;
    readonly stackNote: string;
  };
}

export const enDictionary: Dictionary = {
  localeLabel: "EN",
  switchLocaleLabel: "Switch to Portuguese (PT-BR)",
  themeDarkLabel: "Switch to dark theme",
  themeLightLabel: "Switch to light theme",
  nav: {
    home: "Home",
    cases: "Cases",
    blog: "Blog",
    about: "About",
    contact: "Contact",
  },
  hero: {
    eyebrow: "01 / ENGINEERING PORTFOLIO",
    title: "Senior Full Stack, AI & Systems Architecture",
    subtitle:
      "Production case studies, architectural trade-offs, and technical notes by Luiz Castilho.",
    ctaCases: "Explore Cases",
    ctaResume: "Download ATS Resume (EN)",
  },
  metrics: {
    ordersLabel: "Orders Unified",
    ordersDetail: "3 distributed services",
    ciLabel: "CI Runtime",
    ciDetail: "12,553 tests via SWC",
    latencyLabel: "POS Print Latency",
    latencyDetail: "-75% via Redis & locks",
  },
  footer: {
    rights: "Luiz Castilho · MIT Code · Brand Reserved",
    stackNote: "Obsidian Default · Mineral Paper Light",
  },
};
