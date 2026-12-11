import { getThemeInitScript } from "@portfolio/design-system";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { getLocaleLangInitScript } from "@/modules/i18n";
import { getSiteUrl } from "@/modules/seo/site-url";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "Luiz Castilho — Senior Full Stack · AI · Systems Architect",
  description: "Bilingual engineering portfolio, career case studies, and technical blog.",
  icons: {
    icon: [
      { url: "/brand/icon-lc-favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon-lc-favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/brand/icon-lc-dark.png",
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: deterministic static pre-hydration theme script */}
        <script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: deterministic static pre-hydration locale lang script */}
        <script dangerouslySetInnerHTML={{ __html: getLocaleLangInitScript() }} />
      </head>
      <body className="flex min-h-screen flex-col">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
