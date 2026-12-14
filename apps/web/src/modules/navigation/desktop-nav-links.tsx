"use client";

import type { Locale } from "@portfolio/content/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/modules/i18n";

export interface DesktopNavLinksProps {
  readonly locale: Locale;
  readonly nav: Dictionary["nav"];
}

export function DesktopNavLinks({ locale, nav }: DesktopNavLinksProps) {
  const pathname = usePathname();
  const base = `/${locale}`;

  const links = [
    { href: base, label: nav.home, active: pathname === base || pathname === `${base}/` },
    { href: `${base}/cases`, label: nav.cases, active: pathname.startsWith(`${base}/cases`) },
    { href: `${base}/blog`, label: nav.blog, active: pathname.startsWith(`${base}/blog`) },
    { href: `${base}/about`, label: nav.about, active: pathname.startsWith(`${base}/about`) },
    { href: `${base}/contact`, label: nav.contact, active: pathname.startsWith(`${base}/contact`) },
  ] as const;

  return (
    <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`relative whitespace-nowrap text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${
            item.active
              ? "text-ink-primary after:absolute after:inset-x-0 after:-bottom-2 after:h-[1.5px] after:bg-accent"
              : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
