import Link from "next/link";
import type { ReactNode } from "react";
import "./editor.css";
export function Shell({
  children,
  section = "Artigos",
}: {
  children: ReactNode;
  section?: string;
}) {
  return (
    <div className="bo">
      <header className="boTop">
        <Link href="/articles" className="boBrand">
          <i>lc.</i>
          <span>
            Luiz Castilho<small>ESTÚDIO EDITORIAL</small>
          </span>
        </Link>
        <nav aria-label="Principal">
          <Link href="/articles" aria-current={section === "Artigos" ? "page" : undefined}>
            Artigos
          </Link>
          <Link href="/metrics" aria-current={section === "Métricas" ? "page" : undefined}>
            Métricas
          </Link>
        </nav>
        <span className="private">
          <b /> Privado
        </span>
        <a className="logout" href="/api/auth/signout" aria-label="Sair do painel">
          Sair ↗
        </a>
      </header>
      <main className="boMain">{children}</main>
      <footer className="boFoot">
        <span>LC / BACKOFFICE</span>
        <span>Espaço editorial privado</span>
      </footer>
    </div>
  );
}
