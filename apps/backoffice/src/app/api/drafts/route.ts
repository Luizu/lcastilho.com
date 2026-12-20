import { assertAdminActor, assertAdminMutation } from "@/modules/auth/access";
import { createDraftSchema, parseInput } from "@/modules/drafts/schema";
import { createDraft, listDrafts } from "@/modules/drafts/service";
import type { CreateDraftInput } from "@/modules/drafts/types";
import { apiErrorResponse, privateJson, readJson } from "@/modules/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await assertAdminActor();
    return privateJson({ drafts: await listDrafts() });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    await assertAdminMutation(req);
    const draft = await createDraft(
      parseInput(createDraftSchema, await readJson(req)) as CreateDraftInput,
    );
    return privateJson({ draft }, 201);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
