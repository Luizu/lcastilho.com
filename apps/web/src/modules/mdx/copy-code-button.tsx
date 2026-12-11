"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface CopyCodeButtonProps {
  readonly code: string;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
}

export function CopyCodeButton({
  code,
  copyLabel = "Copy",
  copiedLabel = "Copied",
}: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        timeoutRef.current = null;
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : copyLabel}
      data-testid="copy-code-button"
      className="inline-flex items-center gap-1 rounded-[2px] border border-line-subtle bg-elevated px-2 py-1 font-mono text-xs text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copyLabel}</span>
        </>
      )}
    </button>
  );
}
