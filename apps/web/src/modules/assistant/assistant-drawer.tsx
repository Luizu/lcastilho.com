"use client";

import type { Locale } from "@portfolio/content/client";
import type { AssistantCitation } from "@portfolio/platform/types";
import { ArrowUpRight, CornerDownLeft, Sparkles, X } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { OPEN_ASSISTANT_EVENT } from "./events";

export interface AssistantDrawerProps {
  readonly locale: Locale;
}

type AssistantErrorCode =
  | "RATE_LIMITED"
  | "BUDGET_EXCEEDED"
  | "PROVIDER_UNAVAILABLE"
  | "NETWORK_ERROR";

type StreamEvent =
  | { readonly type: "citations"; readonly citations: readonly AssistantCitation[] }
  | { readonly type: "delta"; readonly text: string }
  | { readonly type: "done"; readonly latencyMs: number; readonly tokens: number }
  | {
      readonly type: "error";
      readonly code: AssistantErrorCode;
      readonly citations?: readonly AssistantCitation[];
    };

interface ChatEntry {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly citations: readonly AssistantCitation[];
  readonly errorCode?: AssistantErrorCode | undefined;
  readonly retryAfterSec?: number | undefined;
}

interface AssistantCopy {
  readonly dialogAriaLabel: string;
  readonly kicker: string;
  readonly title: string;
  readonly subtitle: string;
  readonly closeAriaLabel: string;
  readonly startersHeading: string;
  readonly starters: readonly string[];
  readonly inputLabel: string;
  readonly inputPlaceholder: string;
  readonly sendLabel: string;
  readonly streamingLabel: string;
  readonly citationsHeading: string;
  readonly fallbackCitationsHeading: string;
  readonly kindLabels: {
    readonly case: string;
    readonly blog: string;
    readonly career: string;
  };
  readonly errors: {
    readonly RATE_LIMITED: string;
    readonly RATE_LIMITED_RETRY: (seconds: number) => string;
    readonly BUDGET_EXCEEDED: string;
    readonly PROVIDER_UNAVAILABLE: string;
    readonly NETWORK_ERROR: string;
  };
  readonly footnote: string;
}

function getAssistantCopy(locale: Locale): AssistantCopy {
  switch (locale) {
    case "en":
      return {
        dialogAriaLabel: "AI Career Assistant",
        kicker: "VERIFIED CAREER CONTEXT",
        title: "AI Career Assistant",
        subtitle:
          "Ask about architecture trade-offs, production metrics, or career history. Every answer is grounded in published case studies and articles.",
        closeAriaLabel: "Close AI Assistant",
        startersHeading: "SUGGESTED QUESTIONS",
        starters: [
          "How did you cut CI time by 66%?",
          "Explain the 155ms → 39ms POS optimization",
          "How do you control AI costs in production?",
        ],
        inputLabel: "Ask a question about Luiz Castilho's work",
        inputPlaceholder: "Ask about cases, architecture, or stack...",
        sendLabel: "Send",
        streamingLabel: "Streaming grounded reply...",
        citationsHeading: "Verified sources",
        fallbackCitationsHeading: "Relevant verified sources",
        kindLabels: {
          case: "Case",
          blog: "Blog",
          career: "Career",
        },
        errors: {
          RATE_LIMITED: "Rate limit reached. Explore the closest verified sources directly:",
          RATE_LIMITED_RETRY: (seconds) =>
            `Rate limit reached. Try again in ${seconds}s, or explore the closest verified sources directly:`,
          BUDGET_EXCEEDED:
            "Daily AI token budget reached. Explore the closest verified sources directly:",
          PROVIDER_UNAVAILABLE:
            "Assistant streaming is temporarily unavailable. Explore these verified sources directly:",
          NETWORK_ERROR: "Unable to reach the assistant right now. Please try again shortly.",
        },
        footnote: "Grounded via BM25 retrieval · Zero fabricated metrics · Esc to close",
      };
    case "pt-br":
      return {
        dialogAriaLabel: "Assistente de Carreira com IA",
        kicker: "CONTEXTO VERIFICADO",
        title: "Assistente de Carreira com IA",
        subtitle:
          "Pergunte sobre decisões arquiteturais, métricas em produção ou trajetória. Toda resposta é baseada nos cases e artigos publicados.",
        closeAriaLabel: "Fechar Assistente de IA",
        startersHeading: "PERGUNTAS SUGERIDAS",
        starters: [
          "Como você reduziu o tempo de CI em 66%?",
          "Explique a otimização do POS de 155ms para 39ms",
          "Como você controla custos de IA em produção?",
        ],
        inputLabel: "Faça uma pergunta sobre o trabalho de Luiz Castilho",
        inputPlaceholder: "Pergunte sobre cases, arquitetura ou stack...",
        sendLabel: "Enviar",
        streamingLabel: "Gerando resposta fundamentada...",
        citationsHeading: "Fontes verificadas",
        fallbackCitationsHeading: "Fontes verificadas relevantes",
        kindLabels: {
          case: "Case",
          blog: "Artigo",
          career: "Carreira",
        },
        errors: {
          RATE_LIMITED:
            "Limite temporário atingido. Explore diretamente as fontes verificadas mais próximas:",
          RATE_LIMITED_RETRY: (seconds) =>
            `Limite temporário atingido. Tente novamente em ${seconds}s ou explore diretamente as fontes verificadas mais próximas:`,
          BUDGET_EXCEEDED:
            "Orçamento diário de tokens atingido. Explore diretamente as fontes verificadas:",
          PROVIDER_UNAVAILABLE:
            "Streaming indisponível no momento. Explore estas fontes verificadas diretamente:",
          NETWORK_ERROR:
            "Não foi possível conectar ao assistente agora. Tente novamente em instantes.",
        },
        footnote: "Baseado em busca BM25 · Sem métricas inventadas · Esc para fechar",
      };
    default: {
      const exhaustive: never = locale;
      throw new Error(`Unhandled Locale: ${String(exhaustive)}`);
    }
  }
}

function getErrorCopy(
  copy: AssistantCopy,
  code: AssistantErrorCode,
  retryAfterSec?: number,
): string {
  switch (code) {
    case "RATE_LIMITED":
      return typeof retryAfterSec === "number" && retryAfterSec > 0
        ? copy.errors.RATE_LIMITED_RETRY(Math.ceil(retryAfterSec))
        : copy.errors.RATE_LIMITED;
    case "BUDGET_EXCEEDED":
      return copy.errors.BUDGET_EXCEEDED;
    case "PROVIDER_UNAVAILABLE":
      return copy.errors.PROVIDER_UNAVAILABLE;
    case "NETWORK_ERROR":
      return copy.errors.NETWORK_ERROR;
    default: {
      const exhaustive: never = code;
      throw new Error(`Unhandled AssistantErrorCode: ${String(exhaustive)}`);
    }
  }
}

function isEmptyAssistantPlaceholder(entry: ChatEntry): boolean {
  return (
    entry.role === "assistant" && !entry.content && !entry.errorCode && entry.citations.length === 0
  );
}

function getCitationKindLabel(copy: AssistantCopy, kind: AssistantCitation["kind"]): string {
  switch (kind) {
    case "case":
      return copy.kindLabels.case;
    case "blog":
      return copy.kindLabels.blog;
    case "career":
      return copy.kindLabels.career;
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled AssistantChunkKind: ${String(exhaustive)}`);
    }
  }
}

function parseErrorCode(value: unknown): AssistantErrorCode {
  if (
    value === "RATE_LIMITED" ||
    value === "BUDGET_EXCEEDED" ||
    value === "PROVIDER_UNAVAILABLE" ||
    value === "NETWORK_ERROR"
  ) {
    return value;
  }
  return "PROVIDER_UNAVAILABLE";
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(", ");
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null,
  );
}

export function AssistantDrawer({ locale }: AssistantDrawerProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<readonly ChatEntry[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const copy = useMemo(() => getAssistantCopy(locale), [locale]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openDrawer = useCallback(() => {
    if (!open) {
      const active = document.activeElement;
      previousFocusRef.current =
        active instanceof HTMLElement &&
        active !== document.body &&
        active !== document.documentElement
          ? active
          : null;
    }
    shouldRestoreFocusRef.current = false;
    setOpen(true);
  }, [open]);

  const closeDrawer = useCallback((restoreFocus = false) => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setEntries((prev) => prev.filter((entry) => !isEmptyAssistantPlaceholder(entry)));
    shouldRestoreFocusRef.current = restoreFocus;
    setOpen(false);
  }, []);

  useEffect(() => {
    const handleOpenEvent = () => {
      openDrawer();
    };
    window.addEventListener(OPEN_ASSISTANT_EVENT, handleOpenEvent);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, handleOpenEvent);
  }, [openDrawer]);

  useEffect(() => {
    if (!open) {
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        const previous = previousFocusRef.current;
        previousFocusRef.current = null;
        if (previous?.isConnected) {
          previous.focus();
        }
      } else {
        previousFocusRef.current = null;
      }
      return;
    }

    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) {
          return;
        }
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeDrawer]);

  useEffect(() => {
    if (open && entries.length > 0) {
      bottomRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [open, entries]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const submitQuestion = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question || isStreaming) {
        return;
      }

      const userEntry: ChatEntry = {
        id: `user-${Date.now()}`,
        role: "user",
        content: question,
        citations: [],
      };
      const assistantId = `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const placeholderAssistant: ChatEntry = {
        id: assistantId,
        role: "assistant",
        content: "",
        citations: [],
      };

      const historyPayload = [...entries, userEntry]
        .filter((entry) => !entry.errorCode && entry.content.trim().length > 0)
        .slice(-10)
        .map((entry) => ({
          role: entry.role,
          content: entry.content.trim().slice(0, entry.role === "user" ? 600 : 2400),
        }));

      setInput("");
      setEntries((prev) => [...prev, userEntry, placeholderAssistant]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const updateAssistant = (updater: (current: ChatEntry) => ChatEntry) => {
        setEntries((prev) => prev.map((item) => (item.id === assistantId ? updater(item) : item)));
      };

      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale, messages: historyPayload }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as {
            code?: unknown;
            retryAfterSec?: unknown;
            citations?: AssistantCitation[];
          } | null;
          const errorCode = parseErrorCode(payload?.code);
          const fallbackCitations = Array.isArray(payload?.citations) ? payload.citations : [];
          const retryAfterSec =
            typeof payload?.retryAfterSec === "number" ? payload.retryAfterSec : undefined;

          updateAssistant((current) => ({
            ...current,
            errorCode,
            retryAfterSec,
            citations: fallbackCitations,
          }));
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          updateAssistant((current) => ({ ...current, errorCode: "PROVIDER_UNAVAILABLE" }));
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        const processLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed) {
            return;
          }
          const event = JSON.parse(trimmed) as StreamEvent;
          switch (event.type) {
            case "citations":
              updateAssistant((current) => ({ ...current, citations: event.citations }));
              return;
            case "delta":
              updateAssistant((current) => ({
                ...current,
                content: `${current.content}${event.text}`,
              }));
              return;
            case "done":
              return;
            case "error":
              updateAssistant((current) => ({
                ...current,
                errorCode: parseErrorCode(event.code),
                citations: event.citations ?? current.citations,
              }));
              return;
            default: {
              const exhaustive: never = event;
              throw new Error(`Unhandled StreamEvent: ${String(exhaustive)}`);
            }
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            processLine(line);
          }
        }

        buffer += decoder.decode();
        if (buffer.trim().length > 0) {
          for (const line of buffer.split("\n")) {
            processLine(line);
          }
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setEntries((prev) =>
            prev.filter(
              (entry) => !(entry.id === assistantId && isEmptyAssistantPlaceholder(entry)),
            ),
          );
          return;
        }
        updateAssistant((current) => ({
          ...current,
          errorCode: "NETWORK_ERROR",
        }));
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsStreaming(false);
      }
    },
    [entries, isStreaming, locale],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuestion(input);
  };

  const drawerOverlay = (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label={copy.closeAriaLabel}
        onClick={() => closeDrawer(true)}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={copy.dialogAriaLabel}
        data-testid="assistant-drawer-dialog"
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-line-strong bg-surface text-ink-primary shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line-subtle px-5 py-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.kicker}
            </p>
            <h2 className="text-base font-semibold tracking-tight text-ink-primary">
              {copy.title}
            </h2>
            <p className="text-xs leading-relaxed text-ink-secondary">{copy.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => closeDrawer(true)}
            aria-label={copy.closeAriaLabel}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-ink-tertiary transition-colors duration-150 hover:bg-elevated hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {entries.length === 0 ? (
            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                {copy.startersHeading}
              </p>
              <div className="flex flex-col gap-2">
                {copy.starters.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitQuestion(prompt)}
                    className="rounded-[4px] border border-line-subtle bg-elevated/60 px-3.5 py-2.5 text-left text-sm text-ink-primary transition-colors duration-150 hover:border-accent hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry, index) =>
                entry.role === "user" ? (
                  <div
                    key={entry.id}
                    className="ml-8 rounded-[4px] border border-line-subtle bg-elevated px-3.5 py-2.5 text-sm text-ink-primary"
                  >
                    {entry.content}
                  </div>
                ) : (
                  <div
                    key={entry.id}
                    className="space-y-3 rounded-[4px] border border-line-subtle bg-canvas/50 p-4"
                  >
                    {entry.errorCode ? (
                      <p role="alert" className="text-sm leading-relaxed text-ink-secondary">
                        {getErrorCopy(copy, entry.errorCode, entry.retryAfterSec)}
                      </p>
                    ) : entry.content ? (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-primary">
                        {entry.content}
                      </p>
                    ) : isStreaming && index === entries.length - 1 ? (
                      <p className="font-mono text-xs text-ink-tertiary">{copy.streamingLabel}</p>
                    ) : null}

                    {entry.citations.length > 0 ? (
                      <div className="space-y-2 border-t border-line-subtle pt-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                          {entry.errorCode ? copy.fallbackCitationsHeading : copy.citationsHeading}
                        </p>
                        <ul className="space-y-1.5">
                          {entry.citations.map((citation) => (
                            <li key={citation.url}>
                              <a
                                href={citation.url}
                                onClick={() => closeDrawer(false)}
                                className="group flex items-center justify-between gap-2 rounded-[4px] border border-line-subtle bg-surface px-3 py-2 text-xs transition-colors duration-150 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                              >
                                <span className="min-w-0">
                                  <span className="block truncate font-medium text-ink-primary group-hover:text-accent">
                                    {citation.title}
                                  </span>
                                  <span className="block truncate font-mono text-[11px] text-ink-tertiary">
                                    {getCitationKindLabel(copy, citation.kind)} · {citation.section}
                                  </span>
                                </span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 shrink-0 text-ink-tertiary group-hover:text-accent"
                                  aria-hidden="true"
                                />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ),
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-line-subtle bg-elevated/40 p-4">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={copy.inputPlaceholder}
              aria-label={copy.inputLabel}
              maxLength={600}
              disabled={isStreaming}
              className="h-10 w-full rounded-[4px] border border-line-strong bg-surface px-3 text-sm text-ink-primary placeholder:text-ink-tertiary focus:border-accent focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isStreaming || input.trim().length === 0}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[4px] bg-accent px-3.5 font-mono text-xs font-medium text-[#0E1013] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
            >
              <span>{copy.sendLabel}</span>
              <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 font-mono text-[11px] text-ink-tertiary">{copy.footnote}</p>
        </form>
      </div>
    </div>
  );

  if (!open || !mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(drawerOverlay, document.body);
}
