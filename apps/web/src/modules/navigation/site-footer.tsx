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
    <footer className="border-t border-[#262B34] bg-[#0E1013] py-14 text-[#F4F3EF]">
      <Container className="flex flex-col gap-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link
              href={`/${locale}`}
              aria-label={`Luiz Castilho ${dict.nav.home}`}
              className="inline-flex items-center"
            >
              <BrandLogo tone="dark" size="compact" />
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#7A818C]">
              {dict.footer.contactLabel}
            </p>
            <div className="flex flex-col gap-2 text-sm">
              <a
                href="mailto:contato@lcastilho.com"
                className="w-fit font-mono text-[#DF9142] transition-colors hover:text-[#EBA55D]"
              >
                contato@lcastilho.com
              </a>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-[#A6ACB8]">
                <a
                  href="https://linkedin.com/in/luiz-castilho"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#F4F3EF]"
                >
                  LinkedIn ↗
                </a>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#F4F3EF]"
                  >
                    WhatsApp ↗
                  </a>
                ) : null}
                <a
                  href="https://github.com/Luizu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#F4F3EF]"
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#7A818C]">
              {dict.footer.casesHeading}
            </h2>
            <ul className="space-y-2 text-sm text-[#A6ACB8]">
              {cases.map((item) => (
                <li key={item.frontmatter.slug}>
                  <Link
                    href={`/${locale}/cases/${item.frontmatter.slug}`}
                    className="inline-flex items-baseline gap-2 transition-colors hover:text-[#F4F3EF]"
                  >
                    <span className="font-mono text-xs text-[#DF9142]">
                      {item.frontmatter.index}
                    </span>
                    <span>{item.frontmatter.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#7A818C]">
              {dict.footer.siteHeading}
            </h2>
            <ul className="space-y-2 text-sm text-[#A6ACB8]">
              <li>
                <Link href={`/${locale}`} className="transition-colors hover:text-[#F4F3EF]">
                  {dict.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/cases`} className="transition-colors hover:text-[#F4F3EF]">
                  {dict.nav.cases}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/blog`} className="transition-colors hover:text-[#F4F3EF]">
                  {dict.nav.blog}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="transition-colors hover:text-[#F4F3EF]">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/contact`}
                  className="transition-colors hover:text-[#F4F3EF]"
                >
                  {dict.nav.contact}
                </Link>
              </li>
              <li>
                <a href={`/${locale}/rss.xml`} className="transition-colors hover:text-[#F4F3EF]">
                  RSS ↗
                </a>
              </li>
              <li>
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#F4F3EF]"
                >
                  {dict.nav.cvShort}
                </a>
              </li>
              <li className="pt-1">
                <AssistantTriggerButton
                  label={dict.assistantTriggerLabel}
                  className="text-left font-mono text-xs text-[#DF9142] transition-colors duration-150 hover:text-[#EBA55D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142] motion-reduce:transition-none"
                />
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[#262B34] pt-6 font-mono text-xs text-[#7A818C] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {dict.footer.rights}
          </p>
          <p>Vila Velha, ES · {dict.footer.remoteLabel}</p>
        </div>
      </Container>
    </footer>
  );
}
