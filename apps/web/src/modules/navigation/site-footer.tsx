import { Container } from "@portfolio/design-system";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line-subtle py-8">
      <Container className="flex flex-col justify-between gap-4 text-xs text-ink-tertiary sm:flex-row sm:items-center">
        <p className="font-mono">
          © {new Date().getFullYear()} Luiz Castilho · MIT Code · Brand Reserved
        </p>
        <p className="font-mono">Obsidian Default · Mineral Paper Light</p>
      </Container>
    </footer>
  );
}
