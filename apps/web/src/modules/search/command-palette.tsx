"use client";

import { isLocale, type Locale, type SearchRecord } from "@portfolio/content/client";
import { applyTheme, readCurrentTheme, resolveNextTheme } from "@portfolio/design-system";
import { Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { dispatchOpenAssistant } from "@/modules/assistant/events";
import { getAlternateLocale, LOCALE_COOKIE_NAME } from "@/modules/i18n";
import { useLocaleAlternateHref } from "@/modules/i18n/locale-alternate-context";
import {
  buildCommandItems,
  CANONICAL_EMAIL,
  type CommandItem,
  getCommandGroupLabel,
  getResumePdfPath,
  moveSelectionIndex,
  type QuickActionId,
} from "./command-actions";

export interface CommandPaletteProps {
  readonly locale: Locale;
  readonly records: readonly SearchRecord[];
}

interface PaletteCopy {
  readonly triggerAriaLabel: string;
  readonly dialogAriaLabel: string;
  readonly searchPlaceholder: string;
  readonly searchInputAriaLabel: string;
  readonly listboxAriaLabel: string;
  readonly closeAriaLabel: string;
  readonly emptyState: string;
  readonly emailCopied: string;
  readonly hintNavigate: string;
  readonly hintSelect: string;
  readonly hintClose: string;
}

function getPaletteCopy(locale: Locale): PaletteCopy {
  switch (locale) {
    case "en":
      return {
        triggerAriaLabel: "Open command palette (⌘K)",
        dialogAriaLabel: "Command Palette",
        searchPlaceholder: "Search cases, blog posts, stack, or actions...",
        searchInputAriaLabel: "Search cases, blog posts, stack, or actions",
        listboxAriaLabel: "Search results and quick actions",
        closeAriaLabel: "Close command palette",
        emptyState: "No matching results.",
        emailCopied: "Email copied!",
        hintNavigate: "navigate",
        hintSelect: "open",
        hintClose: "close",
      };
    case "pt-br":
      return {
        triggerAriaLabel: "Abrir paleta de comandos (⌘K)",
        dialogAriaLabel: "Paleta de Comandos",
        searchPlaceholder: "Buscar cases, artigos, tecnologias ou ações...",
        searchInputAriaLabel: "Buscar cases, artigos, tecnologias ou ações",
        listboxAriaLabel: "Resultados da busca e ações rápidas",
        closeAriaLabel: "Fechar paleta de comandos",
        emptyState: "Nenhum resultado encontrado.",
        emailCopied: "E-mail copiado!",
        hintNavigate: "navegar",
        hintSelect: "abrir",
        hintClose: "fechar",
      };
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

export function CommandPalette({ locale, records }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const listboxId = useId();
  const router = useRouter();
  const pathname = usePathname();
  const contextAlternateHref = useLocaleAlternateHref();

  const copy = useMemo(() => getPaletteCopy(locale), [locale]);
  const items = useMemo(() => buildCommandItems(records, query, locale), [records, query, locale]);
  const activeItem = items[selectedIndex];
  const activeDescendantId = activeItem ? `${listboxId}-option-${selectedIndex}` : undefined;

  useEffect(() => {
    setMounted(true);
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openPalette = useCallback(() => {
    if (open) {
      return;
    }
    const active = document.activeElement;
    previousFocusRef.current =
      active instanceof HTMLElement &&
      active !== document.body &&
      active !== document.documentElement
        ? active
        : null;
    shouldRestoreFocusRef.current = false;
    setSelectedIndex(0);
    setOpen(true);
  }, [open]);

  const closePalette = useCallback(
    (restoreFocus = false) => {
      clearCloseTimer();
      shouldRestoreFocusRef.current = restoreFocus;
      setOpen(false);
      setSelectedIndex(0);
    },
    [clearCloseTimer],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          closePalette(true);
        } else {
          openPalette();
        }
        return;
      }
      if (!open) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closePalette(true);
      } else if (event.key === "Tab") {
        event.preventDefault();
        if (document.activeElement === inputRef.current) {
          closeButtonRef.current?.focus();
        } else {
          inputRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, openPalette, closePalette]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      return;
    }
    clearCloseTimer();
    setQuery("");
    setStatusMessage(null);
    if (shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      const previous = previousFocusRef.current;
      previousFocusRef.current = null;
      const target = previous?.isConnected ? previous : triggerRef.current;
      target?.focus();
    } else {
      previousFocusRef.current = null;
    }
  }, [open, clearCloseTimer]);

  useEffect(() => {
    if (!open || !activeDescendantId) {
      return;
    }
    document.getElementById(activeDescendantId)?.scrollIntoView({ block: "nearest" });
  }, [open, activeDescendantId]);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const resolveAlternateLocaleHref = useCallback((): string => {
    if (contextAlternateHref) {
      return contextAlternateHref;
    }
    const targetLocale = getAlternateLocale(locale);
    const segments = pathname.split("/").filter(Boolean);
    if (segments[0] && isLocale(segments[0])) {
      segments[0] = targetLocale;
      return `/${segments.join("/")}`;
    }
    return `/${targetLocale}`;
  }, [contextAlternateHref, locale, pathname]);

  const executeQuickAction = useCallback(
    async (actionId: QuickActionId) => {
      switch (actionId) {
        case "open-assistant": {
          closePalette();
          dispatchOpenAssistant();
          return;
        }
        case "toggle-theme": {
          const next = resolveNextTheme(readCurrentTheme());
          applyTheme(next);
          closePalette(true);
          return;
        }
        case "toggle-locale": {
          const targetLocale = getAlternateLocale(locale);
          // biome-ignore lint/suspicious/noDocumentCookie: lightweight first-party locale preference cookie
          document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`;
          closePalette();
          window.location.assign(resolveAlternateLocaleHref());
          return;
        }
        case "copy-email": {
          try {
            await navigator.clipboard.writeText(CANONICAL_EMAIL);
            setStatusMessage(copy.emailCopied);
            clearCloseTimer();
            closeTimerRef.current = window.setTimeout(() => closePalette(true), 700);
          } catch {
            setStatusMessage(CANONICAL_EMAIL);
          }
          return;
        }
        case "download-cv": {
          window.open(getResumePdfPath(locale), "_blank", "noopener,noreferrer");
          closePalette(true);
          return;
        }
        case "open-contact": {
          closePalette();
          router.push(`/${locale}/contact`);
          return;
        }
        default: {
          const exhaustive: never = actionId;
          throw new Error(`Unhandled QuickActionId: ${String(exhaustive)}`);
        }
      }
    },
    [clearCloseTimer, closePalette, copy.emailCopied, locale, resolveAlternateLocaleHref, router],
  );

  const executeItem = useCallback(
    async (item: CommandItem) => {
      switch (item.kind) {
        case "navigate":
          closePalette();
          router.push(item.href);
          return;
        case "action":
          await executeQuickAction(item.actionId);
          return;
        default: {
          const exhaustive: never = item;
          throw new Error(`Unhandled CommandItem: ${String(exhaustive)}`);
        }
      }
    },
    [closePalette, executeQuickAction, router],
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => moveSelectionIndex(prev, 1, items.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((prev) => moveSelectionIndex(prev, -1, items.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = items[selectedIndex];
      if (chosen) {
        void executeItem(chosen);
      }
    }
  };

  const modalOverlay = (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24">
      <button
        type="button"
        tabIndex={-1}
        aria-label={copy.closeAriaLabel}
        onClick={() => closePalette(true)}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.dialogAriaLabel}
        data-testid="command-palette-dialog"
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-[8px] border border-line-strong bg-surface text-ink-primary shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-center gap-3 border-b border-line-subtle px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-ink-tertiary" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={open}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchInputAriaLabel}
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-activedescendant={activeDescendantId}
            className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
          />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => closePalette(true)}
            aria-label={copy.closeAriaLabel}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-ink-tertiary transition-colors duration-150 hover:bg-elevated hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {statusMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="border-b border-line-subtle bg-accent-tint px-4 py-2 font-mono text-xs text-accent"
          >
            {statusMessage}
          </div>
        ) : null}

        <div
          id={listboxId}
          role="listbox"
          aria-label={copy.listboxAriaLabel}
          className="max-h-80 overflow-y-auto py-1.5"
        >
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-ink-tertiary">{copy.emptyState}</div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  id={`${listboxId}-option-${idx}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={isSelected}
                  onClick={() => void executeItem(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent motion-reduce:transition-none ${
                    isSelected
                      ? "bg-elevated text-ink-primary"
                      : "text-ink-secondary hover:bg-elevated/60"
                  }`}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium text-ink-primary">
                      {item.title}
                    </span>
                    <span className="truncate font-mono text-xs text-ink-tertiary">
                      {item.subtitle}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                    {getCommandGroupLabel(item, locale)}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line-subtle bg-elevated/50 px-4 py-2 font-mono text-[11px] text-ink-tertiary">
          <span className="flex items-center gap-3">
            <span>↑↓ {copy.hintNavigate}</span>
            <span>↵ {copy.hintSelect}</span>
          </span>
          <span>esc {copy.hintClose}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openPalette}
        aria-label={copy.triggerAriaLabel}
        title={copy.triggerAriaLabel}
        data-testid="command-palette-trigger"
        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border border-line-subtle bg-surface font-mono text-xs font-medium tracking-wide text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none sm:w-auto sm:px-2.5"
      >
        <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
        <span className="hidden whitespace-nowrap sm:inline">⌘K</span>
      </button>

      {open && mounted && typeof document !== "undefined"
        ? createPortal(modalOverlay, document.body)
        : null}
    </>
  );
}
