import type { CaseStudyDocument, Locale } from "@portfolio/content";
import { BrandLogo, Container } from "@portfolio/design-system";
import Link from "next/link";
import { AssistantTriggerButton } from "@/modules/assistant/assistant-trigger-button";
import { getResumePdfPath } from "@/modules/career/timeline-data";
import type { Dictionary } from "@/modules/i18n";

export interface SiteFooterProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
  readonly cases: readonly CaseStudyDocument[];
}

export function SiteFooter({ locale, dict, cases }: SiteFooterProps) {
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim();
  const resumeHref = getResumePdfPath(locale);

  return (
    <footer className="border-t border-line-faint bg-recessed py-16 text-ink-primary">
      <Container className="flex flex-col gap-14">
        <div className="flex flex-col justify-between gap-7 rounded-[8px] border border-line-faint bg-surface p-7 sm:p-10 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              {dict.footer.ctaKicker}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-primary sm:text-[26px]">
              {dict.footer.ctaTitle}
            </h2>
            <p className="max-w-[52ch] text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
              {dict.footer.ctaBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/contact`}
              className="inline-flex h-11 items-center rounded-[6px] bg-accent px-5 text-sm font-semibold text-ink-inverse transition-colors duration-150 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            >
              {dict.footer.ctaContact}
            </Link>
            <a
              href="/resume/Luiz_Castilho_CV_PTBR.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-[6px] border border-line-subtle bg-canvas px-4 font-mono text-xs font-medium text-ink-primary transition-colors duration-150 hover:border-line-strong hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            >
              {dict.home.resumePtLabel}
            </a>
            <a
              href="/resume/Luiz_Castilho_Resume_EN.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-[6px] border border-line-subtle bg-canvas px-4 font-mono text-xs font-medium text-ink-primary transition-colors duration-150 hover:border-line-strong hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            >
              {dict.home.resumeEnLabel}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link
              href={`/${locale}`}
              aria-label={`Luiz Castilho ${dict.nav.home}`}
              className="inline-flex items-center"
            >
              <BrandLogo tone="auto" size="compact" />
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
              {dict.footer.contactLabel}
            </p>
            <div className="flex flex-col gap-2 text-sm">
              <a
                href="mailto:contato@lcastilho.com"
                className="w-fit font-mono text-accent transition-colors hover:text-accent-strong"
              >
                contato@lcastilho.com
              </a>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-ink-secondary">
                <a
                  href="https://linkedin.com/in/luiz-castilho"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-ink-primary"
                >
                  LinkedIn ↗
                </a>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-ink-primary"
                  >
                    WhatsApp ↗
                  </a>
                ) : null}
                <a
                  href="https://github.com/Luizu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-ink-primary"
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
              {dict.footer.casesHeading}
            </h2>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {cases.map((item) => (
                <li key={item.frontmatter.slug}>
                  <Link
                    href={`/${locale}/cases/${item.frontmatter.slug}`}
                    className="inline-flex items-baseline gap-2 transition-colors hover:text-ink-primary"
                  >
                    <span className="font-mono text-xs text-accent">{item.frontmatter.index}</span>
                    <span>{item.frontmatter.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
              {dict.footer.siteHeading}
            </h2>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href={`/${locale}`} className="transition-colors hover:text-ink-primary">
                  {dict.nav.home}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/cases`}
                  className="transition-colors hover:text-ink-primary"
                >
                  {dict.nav.cases}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/blog`} className="transition-colors hover:text-ink-primary">
                  {dict.nav.blog}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/about`}
                  className="transition-colors hover:text-ink-primary"
                >
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/contact`}
                  className="transition-colors hover:text-ink-primary"
                >
                  {dict.nav.contact}
                </Link>
              </li>
              <li>
                <a href={`/${locale}/rss.xml`} className="transition-colors hover:text-ink-primary">
                  RSS ↗
                </a>
              </li>
              <li>
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-ink-primary"
                >
                  {dict.nav.cvShort}
                </a>
              </li>
              <li className="pt-1">
                <AssistantTriggerButton
                  label={dict.assistantTriggerLabel}
                  testId="footer-assistant-trigger"
                  className="text-left font-mono text-xs text-accent transition-colors duration-150 hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                />
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-line-faint pt-6 font-mono text-xs text-ink-tertiary sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {dict.footer.rights}
          </p>
          <p>Vila Velha, ES · {dict.footer.remoteLabel}</p>
        </div>
      </Container>
    </footer>
  );
}
