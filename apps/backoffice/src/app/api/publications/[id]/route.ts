import { assertAdminActor } from "@/modules/auth/access";
import { apiErrorResponse, privateJson } from "@/modules/http";
import { publicationStatus } from "@/modules/publishing/service";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdminActor();
    return privateJson({ publication: await publicationStatus((await context.params).id) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
