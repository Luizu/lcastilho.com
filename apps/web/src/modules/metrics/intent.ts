export type Intent = "cv" | "contact";

export function classifyLink(href: string, origin: string, whatsapp?: string): Intent | null {
  let target: URL;
  try {
    target = new URL(href, origin);
  } catch {
    return null;
  }
  if (target.origin === origin) {
    if (
      ["/resume/Luiz_Castilho_Resume_EN.pdf", "/resume/Luiz_Castilho_CV_PTBR.pdf"].includes(
        target.pathname,
      )
    )
      return "cv";
    if (/^\/(en|pt-br)\/contact\/?$/.test(target.pathname)) return "contact";
  }
  if (target.protocol === "mailto:" && target.pathname === "contato@lcastilho.com")
    return "contact";
  if (
    target.protocol === "https:" &&
    (target.href === whatsapp ||
      (/^(www\.)?linkedin\.com$/.test(target.hostname) &&
        target.pathname.replace(/\/$/, "") === "/in/luiz-castilho"))
  )
    return "contact";
  return null;
}

export function emitPaletteIntent(kind: Intent) {
  window.dispatchEvent(new CustomEvent("portfolio:quick-intent", { detail: kind }));
}
