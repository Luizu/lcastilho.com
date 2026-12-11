import { describe, expect, it } from "vitest";
import { getAlternateLocale, getDictionary, negotiateLocale, toHtmlLang } from "./index";

describe("i18n negotiation & dictionaries", () => {
  it("prefers explicit cookie over Accept-Language", () => {
    expect(negotiateLocale("pt-br", "en-US,en;q=0.9")).toBe("pt-br");
    expect(negotiateLocale("en", "pt-BR,pt;q=0.9")).toBe("en");
  });

  it("respects Accept-Language q-weights and declared priority order", () => {
    expect(negotiateLocale(undefined, "en-US,en;q=0.9,pt-BR;q=0.5")).toBe("en");
    expect(negotiateLocale(undefined, "pt-BR,pt;q=0.9,en;q=0.8")).toBe("pt-br");
    expect(negotiateLocale(undefined, "en;q=0.5,pt-BR;q=0.9")).toBe("pt-br");
    expect(negotiateLocale(undefined, "pt-BR;q=0,en;q=0.5")).toBe("en");
    expect(negotiateLocale(undefined, "fr-FR;q=0.9,pt;q=0.7")).toBe("pt-br");
  });

  it("falls back to en for unsupported locales", () => {
    expect(negotiateLocale(undefined, "fr-FR,de;q=0.8")).toBe("en");
    expect(negotiateLocale("es", "fr-FR")).toBe("en");
  });

  it("returns alternate locale and HTML lang codes for en and pt-br", () => {
    expect(getAlternateLocale("en")).toBe("pt-br");
    expect(getAlternateLocale("pt-br")).toBe("en");
    expect(toHtmlLang("en")).toBe("en");
    expect(toHtmlLang("pt-br")).toBe("pt-BR");
  });

  it("returns complete dictionaries for en and pt-br", () => {
    expect(getDictionary("en").localeLabel).toBe("EN");
    expect(getDictionary("pt-br").localeLabel).toBe("PT-BR");
  });
});
