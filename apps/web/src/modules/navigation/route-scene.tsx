"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

export function RouteScene({ children }: { readonly children: ReactNode }) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const curtain = useRef<HTMLDivElement>(null);
  const operation = useRef<Animation | null>(null);
  const maxHold = useRef<number | undefined>(undefined);
  useEffect(() => {
    const stage = curtain.current;
    if (!stage) return;
    const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeIn = () => {
      if (reduced()) return;
      operation.current?.cancel();
      operation.current = stage.animate([{ opacity: 0 }, { opacity: 0.46 }], {
        duration: 155,
        easing: "ease-out",
        fill: "forwards",
      });
      stage.dataset.phase = "leaving";
      window.clearTimeout(maxHold.current);
      maxHold.current = window.setTimeout(() => {
        operation.current?.cancel();
        delete stage.dataset.phase;
      }, 750);
    };
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.altKey ||
        event.shiftKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.target ||
        link.hasAttribute("download") ||
        link.origin !== location.origin ||
        !/^\/(en|pt-br)(\/|$)/.test(link.pathname) ||
        link.pathname === location.pathname
      )
        return;
      fadeIn();
    };
    const onPopState = () => {
      if (location.pathname !== previous.current) fadeIn();
    };
    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("popstate", onPopState);
      clearTimeout(maxHold.current);
      operation.current?.cancel();
    };
  }, []);
  useEffect(() => {
    const stage = curtain.current;
    if (!stage || previous.current === pathname) return;
    previous.current = pathname;
    const opacity = Number(getComputedStyle(stage).opacity);
    window.clearTimeout(maxHold.current);
    operation.current?.cancel();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      delete stage.dataset.phase;
      return;
    }
    stage.dataset.phase = "arriving";
    operation.current = stage.animate([{ opacity: Math.max(0.37, opacity) }, { opacity: 0 }], {
      duration: 290,
      easing: "cubic-bezier(.17,.62,.3,1)",
    });
    operation.current.onfinish = () => {
      delete stage.dataset.phase;
    };
  }, [pathname]);
  return (
    <>
      <main className="flex-1">{children}</main>
      <div ref={curtain} className="route-curtain" aria-hidden="true" data-testid="route-curtain" />
    </>
  );
}
