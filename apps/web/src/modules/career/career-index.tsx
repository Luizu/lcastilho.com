"use client";

import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import styles from "./career-chapters.module.css";
import { getCareerAnchor } from "./career-identity";
import { scrollToCareerTarget } from "./career-viewport";
import type { ExperienceEntry } from "./timeline-data";

export function CareerIndex({
  entries,
  label,
}: {
  readonly entries: readonly Pick<ExperienceEntry, "id" | "company" | "period">[];
  readonly label: string;
}) {
  const [active, setActive] = useState(0);
  const locked = useRef<{ index: number; until: number } | null>(null);
  useEffect(() => {
    const targets = entries.map(({ id }) => document.getElementById(getCareerAnchor(id)));
    let frame = 0;
    const measure = () => {
      frame = 0;
      const hold = locked.current;
      if (hold && performance.now() < hold.until) {
        if (Math.abs((targets[hold.index]?.getBoundingClientRect().top ?? 0) - 104) > 25) return;
      }
      locked.current = null;
      const threshold = Math.min(260, innerHeight * 0.32);
      let selected = 0;
      for (const [i, node] of targets.entries()) {
        if (node && node.getBoundingClientRect().top <= threshold) selected = i;
      }
      setActive(selected);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const followHash = () => {
      locked.current = null;
      schedule();
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("popstate", followHash);
    window.addEventListener("hashchange", followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("popstate", followHash);
      window.removeEventListener("hashchange", followHash);
    };
  }, [entries]);

  const open = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const hash = event.currentTarget.hash;
    const node = document.getElementById(hash.slice(1));
    if (!node) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    locked.current = { index, until: performance.now() + 850 };
    setActive(index);
    if (location.hash !== hash) history.pushState(null, "", hash);
    node.focus({ preventScroll: true });
    scrollToCareerTarget(node, reduce ? "instant" : "smooth");
  };
  return (
    <aside className={styles.indexBar}>
      <nav aria-label={label} data-testid="career-index">
        <span
          aria-hidden="true"
          className={styles.indexMarker}
          style={{ transform: `translateY(${active * 100}%)` }}
        />
        {entries.map((entry, i) => (
          <a
            key={entry.id}
            href={`#${getCareerAnchor(entry.id)}`}
            onClick={(event) => open(event, i)}
            aria-current={active === i ? "location" : undefined}
          >
            {entry.company}
            <span>{entry.period}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
