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
    if (!output || !digits || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const goal = Number(digits.replace(/[.,]/g, ""));
    const comparison = value.split("→");
    const fromText = comparison.length === 2 ? comparison[0]?.match(/\d+/)?.[0] : undefined;
    const from = fromText === undefined ? 0 : Number(fromText);
    if (goal === from || !Number.isFinite(goal)) return;
    const format = new Intl.NumberFormat(locale, { useGrouping: /[.,]/.test(digits) });
    let animation = 0;
    const observe = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const started = performance.now();
        output.dataset.counting = "";
        const draw = (now: number) => {
          const ratio = Math.min(1, (now - started) / 760);
          output.textContent =
            ratio >= 1
              ? digits
              : format.format(Math.round(from + (goal - from) * (1 - (1 - ratio) ** 2.6)));
          if (ratio < 1) animation = requestAnimationFrame(draw);
          else delete output.dataset.counting;
        };
        animation = requestAnimationFrame(draw);
      },
      { threshold: 0.6 },
    );
    observe.observe(output);
    return () => {
      observe.disconnect();
      cancelAnimationFrame(animation);
      output.textContent = digits;
      delete output.dataset.counting;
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
