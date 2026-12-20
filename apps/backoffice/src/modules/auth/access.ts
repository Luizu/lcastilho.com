import { headers } from "next/headers";
import { ApiError } from "../http";
import { auth, authConfigured } from "./config";
import { isAllowedAccount, isDemoRequest, isTrustedMutation } from "./policy";

export interface AdminActor {
  githubAccountId: string;
  demo: boolean;
}

export async function getAdminActor(): Promise<AdminActor | null> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  if (isDemoRequest(process.env.NODE_ENV, process.env.BACKOFFICE_LOCAL_DEMO, host)) {
    return { githubAccountId: "local-fixture", demo: true };
  }
  if (!authConfigured()) return null;
  try {
    // Do not trust forwarded host metadata for auth redirects/cookies.
    const expectedHost = new URL(process.env.BACKOFFICE_ORIGIN ?? "").host;
    if (host !== expectedHost || (requestHeaders.get("x-forwarded-host") ?? host) !== expectedHost)
      return null;
    const session = await auth();
    const accountId = session?.user?.id;
    return accountId &&
      isAllowedAccount("github", accountId, process.env.BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID)
      ? { githubAccountId: accountId, demo: false }
      : null;
  } catch {
    return null;
  }
}

export async function assertAdminActor(): Promise<AdminActor> {
  const actor = await getAdminActor();
  if (!actor) throw new ApiError(401, "unauthorized", "Entre no painel para continuar.");
  return actor;
}

export async function assertAdminMutation(req: Request): Promise<AdminActor> {
  const actor = await assertAdminActor();
  const origin = actor.demo
    ? `http://${(await headers()).get("host")}`
    : process.env.BACKOFFICE_ORIGIN;
  if (!isTrustedMutation(req.headers.get("origin"), origin)) {
    throw new ApiError(403, "forbidden_origin", "Origem da requisição não autorizada.");
  }
  return actor;
}

export async function isConfiguredAuthHost(): Promise<boolean> {
  if (!authConfigured()) return false;
  try {
    const expected = new URL(process.env.BACKOFFICE_ORIGIN ?? "").host;
    const h = await headers();
    return h.get("host") === expected && (h.get("x-forwarded-host") ?? expected) === expected;
  } catch {
    return false;
  }
}
