import fs from "node:fs";
import path from "node:path";
import { isLocale, type Locale } from "@portfolio/content";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { CANONICAL_DOMAIN } from "@/modules/seo/site-url";

export const runtime = "nodejs";

type OgThemeVariant = "dark" | "light";

interface OgThemePalette {
  readonly bg: string;
  readonly inkPrimary: string;
  readonly inkSecondary: string;
  readonly accent: string;
  readonly border: string;
  readonly logoFilename: string;
}

function getOgThemePalette(variant: OgThemeVariant): OgThemePalette {
  switch (variant) {
    case "dark":
      return {
        bg: "#0E1013",
        inkPrimary: "#F4F3EF",
        inkSecondary: "#A6ACB8",
        accent: "#DF9142",
        border: "#262B34",
        logoFilename: "logo-white-tight.png",
      };
    case "light":
      return {
        bg: "#F4F3EF",
        inkPrimary: "#111317",
        inkSecondary: "#4C515C",
        accent: "#9C5518",
        border: "#D6D5CF",
        logoFilename: "logo-black-tight.png",
      };
    default: {
      const exhaustive: never = variant;
      throw new Error(`Unhandled OgThemeVariant: ${String(exhaustive)}`);
    }
  }
}

interface OgLocaleDefaults {
  readonly eyebrow: string;
  readonly title: string;
  readonly roleLine: string;
  readonly portfolioRole: string;
}

function getOgLocaleDefaults(locale: Locale): OgLocaleDefaults {
  switch (locale) {
    case "en":
      return {
        eyebrow: "PORTFOLIO",
        title: "Senior Full Stack, AI & Systems Architecture",
        roleLine: "Senior Full Stack · AI · Systems Architect",
        portfolioRole: "Senior Full Stack & AI Engineer",
      };
    case "pt-br":
      return {
        eyebrow: "PORTFÓLIO",
        title: "Engenharia Full Stack Sênior, IA & Arquitetura de Sistemas",
        roleLine: "Full Stack Sênior · IA · Arquiteto de Sistemas",
        portfolioRole: "Engenheiro Full Stack Sênior & IA",
      };
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

const logoDataUrlCache = new Map<string, string>();

function loadBrandLogoDataUrl(logoFilename: string): string {
  const cached = logoDataUrlCache.get(logoFilename);
  if (cached) {
    return cached;
  }

  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, "public", "brand", logoFilename),
    path.join(cwd, "apps", "web", "public", "brand", logoFilename),
  ];
  const logoPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!logoPath) {
    throw new Error(`Brand logo not found for ${logoFilename}; checked: ${candidates.join(", ")}`);
  }

  const buffer = fs.readFileSync(logoPath);
  const dataUrl = `data:image/png;base64,${buffer.toString("base64")}`;
  logoDataUrlCache.set(logoFilename, dataUrl);
  return dataUrl;
}

const imageOptions = {
  width: 1200,
  height: 630,
  headers: {
    "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  },
};

let nameFont: Buffer | undefined;

function loadNameFont(): Buffer {
  if (nameFont) return nameFont;
  // Gelasio is an openly licensed alternative to the hero's Georgia on the server.
  const filename = "og-gelasio-regular.ttf";
  const cwd = process.cwd();
  const fontPath = [
    path.join(cwd, "public", "brand", filename),
    path.join(cwd, "apps", "web", "public", "brand", filename),
  ].find((candidate) => fs.existsSync(candidate));
  if (!fontPath) throw new Error("Portfolio card font not found");
  nameFont = fs.readFileSync(fontPath);
  return nameFont;
}

function renderPortfolioCard(palette: OgThemePalette, copy: OgLocaleDefaults) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 25,
        backgroundColor: palette.bg,
        color: palette.inkPrimary,
        fontFamily: "Gelasio",
      }}
    >
      <div style={{ display: "flex", fontSize: 146, letterSpacing: -10, lineHeight: 0.96 }}>
        <span>Luiz Castilho</span>
        <span style={{ color: palette.accent }}>.</span>
      </div>
      <div style={{ fontSize: 37, lineHeight: 1.1, color: palette.inkSecondary }}>
        {copy.portfolioRole}
      </div>
    </div>,
    {
      ...imageOptions,
      fonts: [{ name: "Gelasio", data: loadNameFont(), weight: 400, style: "normal" }],
    },
  );
}

export async function GET(request: NextRequest, context: { params: Promise<{ locale: string }> }) {
  const { locale } = await context.params;
  if (!isLocale(locale)) {
    return new Response("Invalid locale", { status: 404 });
  }

  const search = request.nextUrl.searchParams;
  const variant: OgThemeVariant = search.get("theme") === "light" ? "light" : "dark";
  const palette = getOgThemePalette(variant);
  const defaults = getOgLocaleDefaults(locale);

  if (search.get("card") === "portfolio-editorial") {
    return renderPortfolioCard(palette, defaults);
  }

  const eyebrow = (search.get("eyebrow") ?? defaults.eyebrow).slice(0, 48);
  const title = (search.get("title") ?? defaults.title).slice(0, 110);
  const meta = (search.get("meta") ?? `${CANONICAL_DOMAIN} · ${locale.toUpperCase()}`).slice(0, 64);

  const logoSrc = loadBrandLogoDataUrl(palette.logoFilename);

  return new ImageResponse(
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: palette.bg,
        color: palette.inkPrimary,
        padding: "56px 64px",
        borderTop: `4px solid ${palette.accent}`,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* biome-ignore lint/performance/noImgElement: next/og Satori requires native img elements */}
        <img src={logoSrc} alt="Luiz Castilho" width={162} height={42} />
        <div style={{ fontSize: 18, color: palette.accent, letterSpacing: "0.08em" }}>
          {eyebrow}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1020px" }}>
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.12 }}>{title}</div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: `1px solid ${palette.border}`,
          paddingTop: "20px",
          fontSize: 20,
          color: palette.inkSecondary,
        }}
      >
        <span>{meta}</span>
        <span>{defaults.roleLine}</span>
      </div>
    </div>,
    imageOptions,
  );
}
