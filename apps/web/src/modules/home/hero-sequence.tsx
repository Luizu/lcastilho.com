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
    let needsMeasurement = false;
    let target = 0;
    let displayed = 0;
    let previousFrame = 0;

    const readScroll = () => {
      const start = Number.parseFloat(getComputedStyle(stage).top) || 0;
      const travel = Math.max(1, outer.offsetHeight - stage.offsetHeight);
      return clamp((start - outer.getBoundingClientRect().top) / travel);
    };

    const paint = (progress: number) => {
      const sample = Math.round(progress * 10_000);
      if (sample === last) return;
      last = sample;
      outer.style.setProperty("--syntax-away", String(phase(progress, 0.025, 0.235)));
      // Allow two ordinary wheel steps on the plain name while it gently settles.
      outer.style.setProperty("--name-settle", String(phase(progress, 0.2, 0.51)));
      outer.style.setProperty("--name-away", String(phase(progress, 0.495, 0.665)));
      outer.style.setProperty("--role-in", String(phase(progress, 0.545, 0.91)));
      outer.dataset.scene =
        progress < 0.12
          ? "component"
          : progress < 0.495
            ? "name"
            : progress < 0.91
              ? "handoff"
              : "role";
    };

    const draw = (now: number) => {
      raf = 0;
      if (!enhanced) return;
      if (needsMeasurement) {
        target = readScroll();
        needsMeasurement = false;
      }
      const elapsed = previousFrame ? Math.min(50, Math.max(1, now - previousFrame)) : 16;
      // Ease only the painted title, not the scroll position. Cap the lag and snap after leaving
      // the sequence so stopping, jumping to a fragment, or scrolling back never traps the frame.
      const gap = Math.max(-0.15, Math.min(0.15, displayed - target));
      const next = target + gap * Math.exp(-elapsed / 46);
      const settled = target === 0 || target === 1 || Math.abs(target - next) < 0.003;
      displayed = settled ? target : next;
      paint(displayed);
      outer.toggleAttribute("data-settling", !settled);
      previousFrame = settled ? 0 : now;
      if (!settled) raf = requestAnimationFrame(draw);
    };

    const schedule = () => {
      if (!enhanced) return;
      needsMeasurement = true;
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const configure = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = -1;
      previousFrame = 0;
      needsMeasurement = false;
      enhanced = motion.matches;
      outer.toggleAttribute("data-enhanced", enhanced);
      outer.removeAttribute("data-settling");
      if (enhanced) {
        target = readScroll();
        displayed = target;
        paint(displayed);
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
