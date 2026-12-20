"use client";

import { useEffect, useRef } from "react";

export function MetricReveal({
  value,
  locale = "en",
}: {
  readonly value: string;
  readonly locale?: "en" | "pt-br";
}) {
  const visual = useRef<HTMLSpanElement>(null);
  const pieces = value.split("→");
  const target = (pieces.at(-1) ?? value).trim();
  const match = /^(\D*)(\d+(?:[.,]\d{3})*)(.*)$/.exec(target);
  const digits = match?.[2];
  useEffect(() => {
    const output = visual.current;
    if (!output || !digits) return;
    const policy = matchMedia("(prefers-reduced-motion: reduce)");
    const goal = Number(digits.replace(/[.,]/g, ""));
    const comparison = value.split("→");
    const fromText = comparison.length === 2 ? comparison[0]?.match(/\d+/)?.[0] : undefined;
    const from = fromText === undefined ? 0 : Number(fromText);
    if (goal === from || !Number.isFinite(goal) || (goal < 10 && comparison.length === 1)) return;
    const format = new Intl.NumberFormat(locale, { useGrouping: /[.,]/.test(digits) });
    let animation = 0;
    let started = false;
    const settle = () => {
      cancelAnimationFrame(animation);
      output.textContent = digits;
      delete output.dataset.counting;
    };
    const start = () => {
      if (started || policy.matches) return;
      started = true;
      const time = performance.now();
      output.dataset.counting = "";
      const draw = (now: number) => {
        const ratio = Math.min(1, (now - time) / 760);
        output.textContent =
          ratio >= 1
            ? digits
            : format.format(Math.round(from + (goal - from) * (1 - (1 - ratio) ** 2.6)));
        if (ratio < 1) animation = requestAnimationFrame(draw);
        else delete output.dataset.counting;
      };
      animation = requestAnimationFrame(draw);
    };
    const card = output.closest<HTMLElement>("[data-career-card]");
    let observer: IntersectionObserver | undefined;
    if (card) {
      card.addEventListener("career-card-enter", start);
      if (card.hasAttribute("data-revealed")) start();
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting || policy.matches) return;
          observer?.disconnect();
          start();
        },
        { threshold: 0.6 },
      );
      observer.observe(output);
    }
    const onPolicyChange = () => {
      if (policy.matches) settle();
      else if (card?.hasAttribute("data-revealed")) start();
    };
    policy.addEventListener("change", onPolicyChange);
    return () => {
      observer?.disconnect();
      card?.removeEventListener("career-card-enter", start);
      policy.removeEventListener("change", onPolicyChange);
      settle();
    };
  }, [digits, locale, value]);
  return (
    <span data-metric={pieces.length === 2 ? "comparison" : "value"}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {pieces.length === 2 && <span data-beat="from">{pieces[0]?.trim()} → </span>}
        {digits ? (
          <span data-beat="to">
            {match?.[1]}
            <span className="metric-digits">
              <span className="metric-reserve">{digits}</span>
              <span className="metric-visual" ref={visual} data-testid="metric-visual">
                {digits}
              </span>
            </span>
            {match?.[3]}
          </span>
        ) : (
          <span data-beat="to">{target}</span>
        )}
      </span>
    </span>
  );
}
