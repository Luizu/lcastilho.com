import type { Locale } from "@portfolio/content";
import { BrandLogo, Container, ThemeToggle } from "@portfolio/design-system";
import Link from "next/link";
import type { Dictionary } from "@/modules/i18n";
import { LocaleSwitcher } from "@/modules/i18n/locale-switcher";

export interface SiteHeaderProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line-subtle bg-canvas/90 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href={`/${locale}`}
          aria-label={`Luiz Castilho ${dict.nav.home}`}
          data-testid="brand-home-link"
          className="inline-flex items-center rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <BrandLogo />
        </Link>
        <div className="flex items-center gap-3">
          <LocaleSwitcher locale={locale} ariaLabel={dict.switchLocaleLabel} />
          <ThemeToggle darkLabel={dict.themeDarkLabel} lightLabel={dict.themeLightLabel} />
        </div>
      </Container>
    </header>
  );
}
