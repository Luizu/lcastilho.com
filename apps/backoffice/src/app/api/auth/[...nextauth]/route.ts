import type { NextRequest } from "next/server";
import { isConfiguredAuthHost } from "@/modules/auth/access";
import { handlers } from "@/modules/auth/config";
import { privateJson } from "@/modules/http";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await isConfiguredAuthHost()))
    return privateJson(
      { error: { code: "auth_unavailable", message: "Login indisponível." } },
      503,
    );
  const response = await handlers.GET(req);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function POST(req: NextRequest) {
  if (!(await isConfiguredAuthHost()))
    return privateJson(
      { error: { code: "auth_unavailable", message: "Login indisponível." } },
      503,
    );
  const response = await handlers.POST(req);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
