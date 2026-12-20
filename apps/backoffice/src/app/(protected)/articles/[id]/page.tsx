import { ArticleEditor } from "@/modules/editor/ArticleEditor";
import { Shell } from "@/modules/editor/Shell";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Shell>
      <ArticleEditor id={id} />
    </Shell>
  );
}
