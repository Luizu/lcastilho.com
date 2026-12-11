import { Container } from "@portfolio/design-system";
import type { Dictionary } from "@/modules/i18n";

export interface SiteFooterProps {
  readonly dict: Dictionary;
}

export function SiteFooter({ dict }: SiteFooterProps) {
  return (
    <footer className="mt-24 border-t border-line-subtle py-8">
      <Container className="flex flex-col justify-between gap-4 text-xs text-ink-tertiary sm:flex-row sm:items-center">
        <p className="font-mono">
          © {new Date().getFullYear()} {dict.footer.rights}
        </p>
        <p className="font-mono">{dict.footer.stackNote}</p>
      </Container>
    </footer>
  );
}
