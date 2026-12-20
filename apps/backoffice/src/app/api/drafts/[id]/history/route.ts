import { assertAdminActor, assertAdminMutation } from "@/modules/auth/access";
import { parseInput, restoreDraftSchema } from "@/modules/drafts/schema";
import { getDraftHistory, getDraftVersion, restoreDraft } from "@/modules/drafts/service";
import { ApiError, apiErrorResponse, privateJson, readJson } from "@/modules/http";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Context) {
  try {
    await assertAdminActor();
    const id = (await params).id;
    const revision = new URL(req.url).searchParams.get("revision");
    if (revision) {
      if (!/^[0-9a-f-]{30,64}$/i.test(revision))
        throw new ApiError(400, "invalid_input", "Revisão inválida.");
      const draft = await getDraftVersion(id, revision);
      if (!draft) throw new ApiError(404, "draft_not_found", "Revisão não encontrada.");
      return privateJson({ draft });
    }
    return privateJson({ versions: await getDraftHistory(id) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(req: Request, { params }: Context) {
  try {
    await assertAdminMutation(req);
    const { revision, expectedRevision } = parseInput(restoreDraftSchema, await readJson(req));
    return privateJson({
      draft: await restoreDraft((await params).id, revision, expectedRevision),
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
