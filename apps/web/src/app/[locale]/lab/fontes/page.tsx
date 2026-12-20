import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCaseStudies } from "@/modules/content/repository";
import { FontComparison } from "./font-comparison";

export const metadata: Metadata = {
  title: "Teste de fontes dos cases | Luiz Castilho",
  robots: { index: false, follow: false },
};

const examples = [
  { key: "omnichannel-logistics", label: "Logística" },
  { key: "ai-discovery-search", label: "IA & Busca" },
] as const;

export default async function CaseFontLab({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}) {
  if ((await params).locale !== "pt-br") notFound();
  const cases = getCaseStudies("pt-br");
  const samples = examples.map(({ key, label }) => {
    const doc = cases.find(({ frontmatter }) => frontmatter.translationKey === key);
    if (!doc) throw new Error(`Missing typography comparison case: ${key}`);
    return { key, label, metrics: doc.frontmatter.metrics.slice(0, 2) };
  });
  return <FontComparison examples={samples} />;
}
