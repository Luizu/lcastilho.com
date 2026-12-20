import { assertAdminMutation } from "@/modules/auth/access";
import { parseInput } from "@/modules/drafts/schema";
import { apiErrorResponse, privateJson, readJson } from "@/modules/http";
import { publicationInput, publish } from "@/modules/publishing/service";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await assertAdminMutation(req);
    const publication = await publish(parseInput(publicationInput, await readJson(req)));
    return privateJson({ publication }, 202);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
