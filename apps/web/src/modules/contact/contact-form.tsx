"use client";

import type { Locale } from "@portfolio/content/client";
import type React from "react";
import { useId, useState } from "react";
import type { Dictionary } from "@/modules/i18n";

export interface ContactFormProps {
  readonly locale: Locale;
  readonly copy: Dictionary["contactPage"]["form"];
}

interface FieldErrors {
  name?: string | undefined;
  email?: string | undefined;
  message?: string | undefined;
}

type FormStatus =
  | { readonly state: "idle" }
  | { readonly state: "submitting" }
  | { readonly state: "success" }
  | { readonly state: "error"; readonly message: string; readonly fallbackEmail: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FALLBACK_EMAIL = "contato@lcastilho.com";

export function ContactForm({ locale, copy }: ContactFormProps) {
  const idPrefix = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [roleContext, setRoleContext] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ state: "idle" });

  const validateClient = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) {
      errors.name = copy.fieldErrors.name;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = copy.fieldErrors.email;
    }
    if (message.trim().length < 10) {
      errors.message = copy.fieldErrors.message;
    }
    return errors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus({
        state: "error",
        message: copy.errorValidation,
        fallbackEmail: FALLBACK_EMAIL,
      });
      return;
    }

    setFieldErrors({});
    setStatus({ state: "submitting" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
          roleContext: roleContext.trim() || undefined,
          message: message.trim(),
          locale,
          website,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        fallbackEmail?: string;
        issues?: Record<string, string[] | undefined>;
      } | null;

      if (response.ok && payload?.ok) {
        setName("");
        setEmail("");
        setCompany("");
        setRoleContext("");
        setMessage("");
        setWebsite("");
        setStatus({ state: "success" });
        return;
      }

      const fallbackEmail = payload?.fallbackEmail || FALLBACK_EMAIL;

      if (response.status === 400 && payload?.issues) {
        const nextErrors: FieldErrors = {};
        if (payload.issues.name?.length) nextErrors.name = copy.fieldErrors.name;
        if (payload.issues.email?.length) nextErrors.email = copy.fieldErrors.email;
        if (payload.issues.message?.length) nextErrors.message = copy.fieldErrors.message;
        setFieldErrors(nextErrors);
        setStatus({ state: "error", message: copy.errorValidation, fallbackEmail });
        return;
      }

      if (response.status === 429) {
        setStatus({ state: "error", message: copy.errorRateLimited, fallbackEmail });
        return;
      }

      setStatus({ state: "error", message: copy.errorProvider, fallbackEmail });
    } catch {
      setStatus({
        state: "error",
        message: copy.errorProvider,
        fallbackEmail: FALLBACK_EMAIL,
      });
    }
  };

  if (status.state === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="contact-success"
        className="space-y-4 rounded-[4px] border border-line-strong bg-elevated p-6"
      >
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-accent">OK · 200</p>
        <h2 className="text-xl font-semibold tracking-tight text-ink-primary">
          {copy.successTitle}
        </h2>
        <p className="text-sm leading-relaxed text-ink-secondary">{copy.successBody}</p>
        <button
          type="button"
          onClick={() => setStatus({ state: "idle" })}
          className="inline-flex h-9 items-center rounded-[4px] border border-line-strong px-4 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {copy.sendAnotherLabel}
        </button>
      </div>
    );
  }

  const nameId = `${idPrefix}-name`;
  const nameErrorId = `${idPrefix}-name-error`;
  const emailId = `${idPrefix}-email`;
  const emailErrorId = `${idPrefix}-email-error`;
  const companyId = `${idPrefix}-company`;
  const roleId = `${idPrefix}-role`;
  const messageId = `${idPrefix}-message`;
  const messageErrorId = `${idPrefix}-message-error`;
  const websiteId = `${idPrefix}-website`;

  const inputBaseClass =
    "w-full rounded-[6px] border bg-canvas px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-tertiary transition-colors focus:outline-none focus:ring-2 focus:ring-accent/40";

  return (
    <form onSubmit={handleSubmit} noValidate data-testid="contact-form" className="space-y-5">
      {/* Honeypot field hidden from screen readers and keyboard users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={websiteId}>Website</label>
        <input
          id={websiteId}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={nameId}
            className="block font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary"
          >
            {copy.nameLabel} *
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            required
            maxLength={100}
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder={copy.namePlaceholder}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? nameErrorId : undefined}
            className={`${inputBaseClass} ${
              fieldErrors.name ? "border-accent" : "border-line-strong focus:border-accent"
            }`}
          />
          {fieldErrors.name ? (
            <p id={nameErrorId} role="alert" className="font-mono text-xs text-accent">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={emailId}
            className="block font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary"
          >
            {copy.emailLabel} *
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder={copy.emailPlaceholder}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? emailErrorId : undefined}
            className={`${inputBaseClass} ${
              fieldErrors.email ? "border-accent" : "border-line-strong focus:border-accent"
            }`}
          />
          {fieldErrors.email ? (
            <p id={emailErrorId} role="alert" className="font-mono text-xs text-accent">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={companyId}
            className="flex items-baseline justify-between font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary"
          >
            <span>{copy.companyLabel}</span>
            <span className="text-[11px] normal-case tracking-normal text-ink-tertiary">
              {copy.optionalHint}
            </span>
          </label>
          <input
            id={companyId}
            name="company"
            type="text"
            maxLength={100}
            autoComplete="organization"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder={copy.companyPlaceholder}
            className={`${inputBaseClass} border-line-strong focus:border-accent`}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={roleId}
            className="flex items-baseline justify-between font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary"
          >
            <span>{copy.roleContextLabel}</span>
            <span className="text-[11px] normal-case tracking-normal text-ink-tertiary">
              {copy.optionalHint}
            </span>
          </label>
          <input
            id={roleId}
            name="roleContext"
            type="text"
            maxLength={120}
            value={roleContext}
            onChange={(event) => setRoleContext(event.target.value)}
            placeholder={copy.roleContextPlaceholder}
            className={`${inputBaseClass} border-line-strong focus:border-accent`}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={messageId}
          className="block font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary"
        >
          {copy.messageLabel} *
        </label>
        <textarea
          id={messageId}
          name="message"
          required
          maxLength={2000}
          rows={5}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }));
          }}
          placeholder={copy.messagePlaceholder}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? messageErrorId : undefined}
          className={`${inputBaseClass} resize-y ${
            fieldErrors.message ? "border-accent" : "border-line-strong focus:border-accent"
          }`}
        />
        {fieldErrors.message ? (
          <p id={messageErrorId} role="alert" className="font-mono text-xs text-accent">
            {fieldErrors.message}
          </p>
        ) : null}
      </div>

      {status.state === "error" ? (
        <div
          role="alert"
          data-testid="contact-error"
          className="space-y-2 rounded-[4px] border border-accent/60 bg-accent-tint px-4 py-3 text-sm text-ink-primary"
        >
          <p>{status.message}</p>
          <p className="font-mono text-xs">
            <a
              href={`mailto:${status.fallbackEmail}`}
              className="text-accent underline underline-offset-4 transition-colors hover:text-accent-strong"
            >
              {status.fallbackEmail}
            </a>
          </p>
        </div>
      ) : null}

      <div className="pt-1">
        <button
          type="submit"
          disabled={status.state === "submitting"}
          data-testid="contact-submit"
          className="inline-flex h-10 items-center justify-center rounded-[6px] bg-accent px-5 font-mono text-xs font-semibold text-ink-inverse transition-colors duration-150 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 motion-reduce:transition-none"
        >
          {status.state === "submitting" ? copy.submittingLabel : copy.submitLabel}
        </button>
      </div>
    </form>
  );
}
