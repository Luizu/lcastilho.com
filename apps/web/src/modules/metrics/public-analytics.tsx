"use client";
import type { BeforeSendEvent } from "@vercel/analytics/next";
import { Analytics } from "@vercel/analytics/next";
import { useCallback, useMemo } from "react";
export function PublicAnalytics({ paths }: { paths: string[] }) {
  const allowed = useMemo(() => new Set(paths), [paths]);
  const beforeSend = useCallback(
    (event: BeforeSendEvent) => {
      try {
        const url = new URL(event.url, window.location.origin);
        if (url.origin !== window.location.origin || !allowed.has(url.pathname.replace(/\/$/, "")))
          return null;
        return { ...event, url: url.origin + url.pathname };
      } catch {
        return null;
      }
    },
    [allowed],
  );
  return <Analytics beforeSend={beforeSend} />;
}
