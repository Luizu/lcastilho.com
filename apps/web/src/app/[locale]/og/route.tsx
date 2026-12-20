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
}

function getOgLocaleDefaults(locale: Locale): OgLocaleDefaults {
  switch (locale) {
    case "en":
      return {
        eyebrow: "PORTFOLIO",
        title: "Senior Full Stack, AI & Systems Architecture",
        roleLine: "Senior Full Stack · AI · Systems Architect",
      };
    case "pt-br":
      return {
        eyebrow: "PORTFÓLIO",
        title: "Engenharia Full Stack Sênior, IA & Arquitetura de Sistemas",
        roleLine: "Full Stack Sênior · IA · Arquiteto de Sistemas",
      };
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

const logoDataUrlCache = new Map<string, string>();

function readBrandAsset(filename: string): Buffer {
  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, "public", "brand", filename),
    path.join(cwd, "apps", "web", "public", "brand", filename),
  ];
  const assetPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!assetPath) {
    throw new Error(`Brand asset not found for ${filename}; checked: ${candidates.join(", ")}`);
  }
  return fs.readFileSync(assetPath);
}

function loadBrandLogoDataUrl(filename: string): string {
  const cached = logoDataUrlCache.get(filename);
  if (cached) return cached;

  const dataUrl = `data:image/png;base64,${readBrandAsset(filename).toString("base64")}`;
  logoDataUrlCache.set(filename, dataUrl);
  return dataUrl;
}

const imageOptions = {
  width: 1200,
  height: 630,
  headers: {
    "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  },
};

let coverFonts: { regular: Buffer; bold: Buffer } | undefined;

function renderPortfolioCard(variant: OgThemeVariant, locale: Locale) {
  const palette = getOgThemePalette(variant);
  const markVariant = variant === "dark" ? "light" : "dark";
  const markPalette = getOgThemePalette(markVariant);
  const markSrc = loadBrandLogoDataUrl(`icon-lc-${markVariant}.png`);
  const heading =
    locale === "pt-br" ? ["Engenheiro de", "software sênior"] : ["Senior software", "engineer"];
  const specialty = locale === "pt-br" ? "Full Stack & IA" : "Full Stack & AI";

  coverFonts ??= {
    regular: readBrandAsset("og-ibm-plex-sans-regular.ttf"),
    bold: readBrandAsset("og-ibm-plex-sans-bold.ttf"),
  };

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: palette.bg,
        color: palette.inkPrimary,
        fontFamily: "LC Cover Sans",
      }}
    >
      <div style={{ width: 722, height: "100%", display: "flex", position: "relative" }}>
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 51,
            left: 61,
            fontSize: 42,
            fontWeight: 700,
          }}
        >
          Luiz Castilho
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            top: 193,
            left: 61,
            right: 59,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 82,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: -1.9,
            }}
          >
            {heading.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <span style={{ fontSize: 39, marginTop: 15, color: palette.inkSecondary }}>
            {specialty}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 506,
            left: 61,
            right: 59,
            paddingTop: 25,
            borderTop: `2px solid ${variant === "dark" ? "#373b42" : "#c9c6bd"}`,
            fontSize: 31,
            color: palette.inkSecondary,
          }}
        >
          {CANONICAL_DOMAIN}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 478,
          height: "100%",
          backgroundColor: markPalette.bg,
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: next/og Satori requires native img elements */}
        <img src={markSrc} width={478} height={478} alt="" />
      </div>
    </div>,
    {
      ...imageOptions,
      fonts: [
        { name: "LC Cover Sans", data: coverFonts.regular, weight: 400, style: "normal" },
        { name: "LC Cover Sans", data: coverFonts.bold, weight: 700, style: "normal" },
      ],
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

  if (search.get("card") === "portfolio-cover") {
    return renderPortfolioCard(variant, locale);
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
