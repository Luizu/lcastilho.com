import { isLocale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/modules/contact/contact-form";
import { getDictionary } from "@/modules/i18n";
import { buildPageMetadata } from "@/modules/seo/metadata";

interface ContactPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: `${dict.nav.contact} — Luiz Castilho`,
    description: dict.contactPage.subtitle,
    canonicalPath: `/${locale}/contact`,
    languages: {
      en: "/en/contact",
      "pt-BR": "/pt-br/contact",
    },
  });
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim();

  return (
    <div className="py-12 sm:py-16">
      <Container className="space-y-12">
        <header className="space-y-3 border-b border-line-subtle pb-8">
          <p className="font-mono text-xs font-medium tracking-[0.08em] text-accent">
            {dict.contactPage.indexLabel}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
            {dict.contactPage.title}
          </h1>
          <p className="max-w-[65ch] text-base leading-relaxed text-ink-secondary">
            {dict.contactPage.subtitle}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <ContactForm locale={locale} copy={dict.contactPage.form} />
          </div>

          <aside className="space-y-6 border-t border-line-subtle pt-8 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-10">
            <div className="space-y-2">
              <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-ink-tertiary">
                {dict.contactPage.directHeading}
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {dict.contactPage.directNote}
              </p>
            </div>

            <div className="space-y-3 border-t border-line-subtle pt-5">
              <a
                href="mailto:contato@lcastilho.com"
                className="block w-fit font-mono text-sm font-medium text-accent transition-colors hover:text-accent-strong"
              >
                contato@lcastilho.com
              </a>
              <p className="font-mono text-xs text-ink-tertiary">
                {dict.contactPage.locationLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-line-subtle pt-5 text-sm text-ink-secondary">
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

            <div className="flex flex-wrap gap-3 border-t border-line-subtle pt-5">
              <a
                href="/resume/Luiz_Castilho_Resume_EN.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-[4px] border border-line-strong px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent"
              >
                {dict.home.resumeEnLabel}
              </a>
              <a
                href="/resume/Luiz_Castilho_CV_PTBR.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-[4px] border border-line-strong px-3.5 font-mono text-xs font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent"
              >
                {dict.home.resumePtLabel}
              </a>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
