"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";
import { classifyLink, type Intent } from "./intent";

export function IntentListener({ paths, source }: { paths: string[]; source: string }) {
  useEffect(() => {
    const allowed = new Set(paths);
    function send(kind: Intent) {
      const page = window.location.pathname.replace(/\/$/, "");
      if (!allowed.has(page)) return;
      // Never wait, prevent default navigation, or retry against another source.
      try {
        if (source === "vercel") {
          track("portfolio_" + kind);
          return;
        }
        if (source === "upstash")
          void fetch("/api/intent", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ kind, page }),
            keepalive: true,
            credentials: "omit",
            referrerPolicy: "no-referrer",
          }).catch(() => {});
      } catch {
        /* A blocked tracker must not interfere with the click. */
      }
    }
    function click(e: MouseEvent) {
      if (!(e.target instanceof Element) || !e.isTrusted) return;
      const link = e.target.closest("a[href]");
      if (!link) return;
      const intent = classifyLink(
        link.getAttribute("href") ?? "",
        window.location.origin,
        process.env.NEXT_PUBLIC_WHATSAPP_URL,
      );
      if (intent) send(intent);
    }
    function palette(e: Event) {
      const kind = (e as CustomEvent).detail;
      if (kind === "cv" || kind === "contact") send(kind);
    }
    document.addEventListener("click", click, true);
    window.addEventListener("portfolio:quick-intent", palette);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("portfolio:quick-intent", palette);
    };
  }, [paths, source]);
  return null;
}
