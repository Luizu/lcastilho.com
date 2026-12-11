import type { Locale } from "@portfolio/content";
import { Container } from "@portfolio/design-system";
import Link from "next/link";
import type { Dictionary } from "@/modules/i18n";

export interface HomeHeroProps {
  readonly locale: Locale;
  readonly dict: Dictionary;
}

export function HomeHero({ locale, dict }: HomeHeroProps) {
  return (
    <section className="border-b border-[#262B34] bg-[#0E1013] pt-8 pb-7 text-[#F4F3EF] sm:pt-10 sm:pb-8">
      <Container>
        <h1 className="text-[clamp(3.25rem,8.8vw,7.5rem)] leading-[0.95] font-bold tracking-[-0.045em] uppercase text-[#F4F3EF]">
          {dict.hero.name}
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#262B34] pt-5 md:grid-cols-12 md:items-start">
          <div className="md:col-span-3">
            <p className="text-sm font-semibold tracking-tight text-[#F4F3EF] sm:text-base">
              {dict.hero.role}
            </p>
          </div>

          <div className="md:col-span-6">
            <p className="max-w-[58ch] text-sm leading-relaxed text-[#A6ACB8]">{dict.hero.bio}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-3 md:justify-end">
            <a
              href="#cases"
              className="inline-flex h-9 items-center rounded-[4px] bg-[#DF9142] px-4 text-xs font-semibold text-[#111317] transition-colors duration-150 hover:bg-[#EBA55D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
            >
              {dict.hero.ctaCases}
            </a>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex h-9 items-center rounded-[4px] border border-[#3A414E] px-4 text-xs font-medium text-[#F4F3EF] transition-colors duration-150 hover:border-[#7A818C] hover:bg-[#1C2027] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9142]"
            >
              {dict.hero.ctaContact}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
