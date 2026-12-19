"use client";

import type { Locale } from "@portfolio/content/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import type { Dictionary } from "@/modules/i18n";

export interface DesktopNavLinksProps {
  readonly locale: Locale;
  readonly nav: Dictionary["nav"];
}

export function DesktopNavLinks({ locale, nav }: DesktopNavLinksProps) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [ruler, setRuler] = useState<{ left: number; width: number } | null>(null);
  const base = `/${locale}`;

  const links = [
    { href: base, label: nav.home, active: pathname === base || pathname === `${base}/` },
    { href: `${base}/cases`, label: nav.cases, active: pathname.startsWith(`${base}/cases`) },
    { href: `${base}/blog`, label: nav.blog, active: pathname.startsWith(`${base}/blog`) },
    { href: `${base}/about`, label: nav.about, active: pathname.startsWith(`${base}/about`) },
    { href: `${base}/contact`, label: nav.contact, active: pathname.startsWith(`${base}/contact`) },
  ] as const;

  useLayoutEffect(() => {
    const parent = navRef.current;
    if (!parent) return;
    const measure = () => {
      const current = Array.from(parent.querySelectorAll("a")).find(
        (item) => item.dataset.routeActive === pathname,
      );
      if (current) setRuler({ left: current.offsetLeft, width: current.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    for (const child of parent.querySelectorAll("a")) observer.observe(child);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <nav ref={navRef} aria-label="Primary" className="relative hidden items-center gap-7 md:flex">
      <span
        aria-hidden="true"
        data-testid="active-nav-indicator"
        className="nav-ruler"
        style={{ width: ruler?.width ?? 0, transform: `translateX(${ruler?.left ?? 0}px)` }}
      />

      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          data-route-active={item.active ? pathname : undefined}
          className={`relative whitespace-nowrap text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${
            item.active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
