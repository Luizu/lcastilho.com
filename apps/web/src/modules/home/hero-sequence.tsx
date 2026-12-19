"use client";

import { useEffect, useRef } from "react";
import styles from "./home-hero.module.css";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

const phase = (progress: number, start: number, end: number) => {
  const x = clamp((progress - start) / (end - start));
  return x * x * (3 - 2 * x);
};

export function HeroSequence({
  name,
  title,
  cue,
}: {
  readonly name: string;
  readonly title: readonly [string, string];
  readonly cue: string;
}) {
  const sequence = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const parts = name.split(" ");
  const givenName = parts[0];
  const surname = parts.slice(1).join("");

  useEffect(() => {
    const outer = sequence.current;
    const stage = frame.current;
    if (!outer || !stage) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let raf = 0;
    let anchorRaf = 0;
    let last = -1;
    let enhanced = false;

    const draw = () => {
      raf = 0;
      if (!enhanced) return;
      const start = Number.parseFloat(getComputedStyle(stage).top) || 0;
      const travel = Math.max(1, outer.offsetHeight - stage.offsetHeight);
      const current = Math.round(
        clamp((start - outer.getBoundingClientRect().top) / travel) * 10_000,
      );
      if (current === last) return;
      last = current;
      const progress = current / 10_000;
      outer.style.setProperty("--syntax-away", String(phase(progress, 0.035, 0.3)));
      // Give the plain name a beat of its own without holding a completely static frame.
      outer.style.setProperty("--name-settle", String(phase(progress, 0.25, 0.43)));
      outer.style.setProperty("--name-away", String(phase(progress, 0.37, 0.66)));
      outer.style.setProperty("--role-in", String(phase(progress, 0.49, 0.91)));
      outer.dataset.scene =
        progress < 0.12
          ? "component"
          : progress < 0.4
            ? "name"
            : progress < 0.91
              ? "handoff"
              : "role";
    };

    const schedule = () => {
      if (enhanced && !raf) raf = requestAnimationFrame(draw);
    };

    const configure = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = -1;
      enhanced = motion.matches;
      outer.toggleAttribute("data-enhanced", enhanced);
      if (enhanced) {
        draw();
        return;
      }
      delete outer.dataset.scene;
      for (const prop of ["--syntax-away", "--name-settle", "--name-away", "--role-in"]) {
        outer.style.removeProperty(prop);
      }
    };

    configure();
    const initialHash = location.hash;
    if (enhanced && initialHash) {
      // The first hydration adds scroll travel. Keep direct anchors at the same destination.
      const target = document.getElementById(initialHash.slice(1));
      if (target && !outer.contains(target)) {
        anchorRaf = requestAnimationFrame(() => {
          if (location.hash === initialHash)
            target.scrollIntoView({ block: "start", behavior: "instant" });
          schedule();
        });
      }
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", configure);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(anchorRaf);
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", configure);
    };
  }, []);

  return (
    <div ref={sequence} className={styles.sequence} data-testid="hero-sequence">
      <div ref={frame} className={styles.sticky} data-testid="hero-stage">
        <div className={styles.nameScene} data-testid="hero-name-stage">
          <h1 id="opening-name" className={styles.name}>
            <span className="sr-only">{name}</span>
            <span aria-hidden="true" className={styles.jsx}>
              <span className={styles.bracket} data-testid="hero-bracket">
                &lt;
              </span>
              <span className={styles.given}>{givenName}</span>
              <span className={styles.gap} data-testid="hero-name-gap" />
              <span className={styles.surname}>{surname}</span>
              <span className={styles.close} data-testid="hero-bracket">
                {" "}
                /&gt;
              </span>
              <span className={styles.period}>.</span>
            </span>
          </h1>
          <a href="#intro" className={styles.cue}>
            {cue}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className={styles.roleScene} data-testid="hero-role-stage">
          <h2 id="intro-title" className={styles.headline}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h2>
        </div>
      </div>
    </div>
  );
}
