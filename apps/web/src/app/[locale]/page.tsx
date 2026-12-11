import { isLocale } from "@portfolio/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPosts, getCaseStudies } from "@/modules/content/repository";
import { AiWorkflowSection } from "@/modules/home/ai-workflow-section";
import { ExperienceSection } from "@/modules/home/experience-section";
import { HomeHero } from "@/modules/home/home-hero";
import { RecentPostsSection } from "@/modules/home/recent-posts-section";
import { SelectedWorkSection } from "@/modules/home/selected-work-section";
import { getDictionary } from "@/modules/i18n";
import { buildPageMetadata } from "@/modules/seo/metadata";

interface LocaleHomePageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: LocaleHomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: `Luiz Castilho — ${dict.hero.role}`,
    description: dict.hero.bio,
    canonicalPath: `/${locale}`,
    languages: {
      en: "/en",
      "pt-BR": "/pt-br",
    },
  });
}

export default async function LocaleHomePage({ params }: LocaleHomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const cases = getCaseStudies(locale);
  const posts = getBlogPosts(locale);

  return (
    <>
      <HomeHero locale={locale} dict={dict} />
      <SelectedWorkSection locale={locale} dict={dict} cases={cases} />
      <AiWorkflowSection dict={dict} />
      <ExperienceSection locale={locale} dict={dict} />
      <RecentPostsSection locale={locale} dict={dict} posts={posts} />
    </>
  );
}
