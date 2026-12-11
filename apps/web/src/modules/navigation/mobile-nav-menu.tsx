"use client";

import type { Locale } from "@portfolio/content/client";
import { Container } from "@portfolio/design-system";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Dictionary } from "@/modules/i18n";

export interface MobileNavMenuProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly resumeHref: string;
}

export function MobileNavMenu({ locale, dict, resumeHref }: MobileNavMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        event.target instanceof Node &&
        !wrapperRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <div ref={wrapperRef} className="sm:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? dict.nav.menuCloseLabel : dict.nav.menuOpenLabel}
        data-testid="mobile-nav-toggle"
        className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#262B34] bg-[#0E1013] text-[#A6ACB8] transition-colors duration-150 hover:bg-[#1C2027] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {open ? (
        <div
          id={panelId}
          data-testid="mobile-nav-panel"
          className="absolute inset-x-0 top-full border-t border-b border-[#262B34] bg-[#0E1013] text-[#F4F3EF] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <Container className="flex flex-col gap-1 py-4">
            <nav aria-label={dict.nav.mobileNavAriaLabel} className="flex flex-col gap-1">
              <Link
                href={`/${locale}/cases`}
                onClick={closeMenu}
                className="flex h-10 items-center rounded-[4px] px-2 text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:bg-[#1C2027] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
              >
                {dict.nav.cases}
              </Link>
              <Link
                href={`/${locale}/blog`}
                onClick={closeMenu}
                className="flex h-10 items-center rounded-[4px] px-2 text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:bg-[#1C2027] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
              >
                {dict.nav.blog}
              </Link>
              <Link
                href={`/${locale}/about`}
                onClick={closeMenu}
                className="flex h-10 items-center rounded-[4px] px-2 text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:bg-[#1C2027] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
              >
                {dict.nav.about}
              </Link>
              <Link
                href={`/${locale}/contact`}
                onClick={closeMenu}
                className="flex h-10 items-center rounded-[4px] px-2 text-sm font-medium text-[#A6ACB8] transition-colors duration-150 hover:bg-[#1C2027] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
              >
                {dict.nav.contact}
              </Link>
            </nav>

            <div className="mt-2 border-t border-[#262B34] pt-3">
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.nav.cvAriaLabel}
                onClick={closeMenu}
                className="inline-flex h-10 w-full items-center justify-center rounded-[4px] bg-[#F4F3EF] px-3 font-mono text-xs font-semibold text-[#111317] transition-colors duration-150 hover:bg-[#DF9142] hover:text-[#111317] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
              >
                {dict.nav.cvShort}
              </a>
            </div>
          </Container>
        </div>
      ) : null}
    </div>
  );
}
