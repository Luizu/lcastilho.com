import { BrandLogo, Container, ThemeToggle } from "@portfolio/design-system";
import Link from "next/link";

export interface SiteHeaderProps {
  readonly homeHref?: string;
}

export function SiteHeader({ homeHref = "/" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line-subtle bg-canvas/90 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href={homeHref}
          aria-label="Luiz Castilho Home"
          data-testid="brand-home-link"
          className="inline-flex items-center rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <BrandLogo />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle darkLabel="Switch to dark theme" lightLabel="Switch to light theme" />
        </div>
      </Container>
    </header>
  );
}
