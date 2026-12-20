import { assertAdminActor, assertAdminMutation } from "@/modules/auth/access";
import { parseInput, updateDraftSchema } from "@/modules/drafts/schema";
import { getDraft, saveDraft } from "@/modules/drafts/service";
import type { UpdateDraftInput } from "@/modules/drafts/types";
import { ApiError, apiErrorResponse, privateJson, readJson } from "@/modules/http";

import { getLatestPublication } from "@/modules/publishing/service";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Context) {
  try {
    await assertAdminActor();
    const draft = await getDraft((await params).id);
    if (!draft) throw new ApiError(404, "draft_not_found", "Rascunho não encontrado.");
    return privateJson({ draft, latestPublication: await getLatestPublication(draft.id) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PUT(req: Request, { params }: Context) {
  try {
    await assertAdminMutation(req);
    const input = parseInput(updateDraftSchema, await readJson(req)) as UpdateDraftInput;
    return privateJson({ draft: await saveDraft((await params).id, input) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
