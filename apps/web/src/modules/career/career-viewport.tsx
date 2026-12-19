"use client";

import { type ReactNode, useEffect, useRef } from "react";
import styles from "./career-chapters.module.css";

const pinTop = 90;
export function scrollToCareerTarget(node: HTMLElement, behavior: ScrollBehavior) {
  const outer = node.closest<HTMLElement>("[data-career-stage][data-pinned]");
  const content = outer?.querySelector<HTMLElement>("[data-career-content]");
  if (!outer || !content) {
    node.scrollIntoView({ block: "start", behavior });
    return;
  }
  const distance = node.getBoundingClientRect().top - content.getBoundingClientRect().top;
  const travel = Number(outer.dataset.travel ?? 0);
  const top =
    outer.getBoundingClientRect().top +
    window.scrollY -
    pinTop +
    Math.min(travel, Math.max(0, distance));
  window.scrollTo({ top, behavior });
}

export function CareerViewport({
  index,
  children,
}: {
  readonly index: ReactNode;
  readonly children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outer = stage.current;
    const viewport = frame.current;
    const body = content.current;
    if (!outer || !viewport || !body) return;
    const media = matchMedia(
      "(min-width: 960px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
    );
    let next = 0;
    let travel = 0;
    let pinned = false;
    const render = () => {
      next = 0;
      if (!pinned) return;
      const displacement = Math.max(
        0,
        Math.min(travel, pinTop - outer.getBoundingClientRect().top),
      );
      body.style.transform = `translateY(${-displacement}px)`;
    };
    const schedule = () => {
      if (!next) next = requestAnimationFrame(render);
    };
    const followHash = () => {
      if (!pinned || !/^#career-\d+$/.test(location.hash)) return;
      const target = document.getElementById(location.hash.slice(1));
      if (target) scrollToCareerTarget(target, "instant");
    };
    const measure = () => {
      if (!media.matches) {
        pinned = false;
        delete outer.dataset.pinned;
        delete outer.dataset.travel;
        outer.style.height = "";
        body.style.transform = "";
        return;
      }
      const shouldFollow = !pinned;
      outer.dataset.pinned = "";
      travel = Math.max(0, body.scrollHeight - viewport.clientHeight);
      outer.dataset.travel = String(travel);
      outer.style.height = `${travel + viewport.clientHeight}px`;
      pinned = true;
      render();
      if (shouldFollow) requestAnimationFrame(followHash);
    };
    const onFocus = (event: FocusEvent) => {
      const node = event.target;
      if (!pinned || !(node instanceof HTMLElement) || node.tabIndex === -1) return;
      const rect = node.getBoundingClientRect();
      const boundary = viewport.getBoundingClientRect();
      if (rect.top < boundary.top || rect.bottom > boundary.bottom)
        scrollToCareerTarget(node, "instant");
    };
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    media.addEventListener("change", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("hashchange", followHash);
    window.addEventListener("popstate", followHash);
    body.addEventListener("focusin", onFocus);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(next);
      media.removeEventListener("change", measure);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("popstate", followHash);
      body.removeEventListener("focusin", onFocus);
    };
  }, []);
  return (
    <div ref={stage} className={styles.viewportStage} data-career-stage data-testid="career-stage">
      <div className={styles.viewportFrame} ref={frame} data-testid="career-frame">
        {index}
        <div className={styles.viewportClip}>
          <div ref={content} data-career-content data-testid="career-movement">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
