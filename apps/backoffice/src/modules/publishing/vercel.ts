import { requireSetting } from "../github";
import { ApiError } from "../http";
import type { PublicationAction } from "./plan";

interface VercelConfig {
  token: string;
  projectId: string;
  teamId?: string;
  origin: string;
}
interface ProductionCheck {
  commit: string;
  path: string;
  action: PublicationAction;
}
export type DeploymentCheck = "awaiting_deploy" | "failed_deploy" | "live" | "unavailable";

export function getVercelConfig(): VercelConfig {
  const origin = requireSetting("BACKOFFICE_PUBLIC_ORIGIN");
  const teamId = process.env.BACKOFFICE_VERCEL_TEAM_ID;
  if (!/^https:\/\/[A-Za-z0-9.-]+\/?$/.test(origin)) {
    throw new ApiError(
      503,
      "invalid_public_origin",
      "A origem configurada do portfólio é inválida.",
    );
  }
  return {
    token: requireSetting("BACKOFFICE_VERCEL_TOKEN"),
    projectId: requireSetting("BACKOFFICE_VERCEL_PROJECT_ID"),
    origin,
    ...(teamId ? { teamId } : {}),
  };
}

export async function checkProductionStatus(
  config: VercelConfig,
  check: ProductionCheck,
  request: typeof fetch = fetch,
): Promise<DeploymentCheck> {
  try {
    const origin = new URL(config.origin);
    if (
      origin.protocol !== "https:" ||
      !/^\/(?:en|pt-br)\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(check.path)
    )
      return "awaiting_deploy";
    const query = new URLSearchParams({
      target: "production",
      projectId: config.projectId,
      sha: check.commit,
      limit: "10",
    });
    if (config.teamId) query.set("teamId", config.teamId);
    const auth = {
      headers: { Authorization: `Bearer ${config.token}` },
      cache: "no-store" as const,
      redirect: "error" as const,
    };
    const response = await request(`https://api.vercel.com/v7/deployments?${query.toString()}`, {
      ...auth,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return "unavailable";
    const data = (await response.json()) as {
      deployments?: Array<{
        uid: string;
        state?: string;
        readyState?: string;
        target?: string;
        meta?: { githubCommitSha?: string; gitCommitSha?: string };
        gitSource?: { sha?: string };
      }>;
    };
    const match = data.deployments?.find(
      (deployment) =>
        deployment.target === "production" &&
        (deployment.gitSource?.sha ??
          deployment.meta?.githubCommitSha ??
          deployment.meta?.gitCommitSha) === check.commit,
    );
    if (!match) return "awaiting_deploy";
    const state = match.readyState ?? match.state;
    if (state === "CANCELED" || state === "ERROR" || state === "BLOCKED") return "failed_deploy";
    if (state !== "READY") return "awaiting_deploy";
    const aliasQuery = config.teamId ? `?teamId=${encodeURIComponent(config.teamId)}` : "";
    const aliasesResponse = await request(
      `https://api.vercel.com/v2/deployments/${encodeURIComponent(match.uid)}/aliases${aliasQuery}`,
      { ...auth, signal: AbortSignal.timeout(5000) },
    );
    if (!aliasesResponse.ok) return "unavailable";
    const result = (await aliasesResponse.json()) as {
      aliases?: Array<{ alias: string; redirect?: string }>;
    };
    if (!result.aliases?.some(({ alias, redirect }) => alias === origin.host && !redirect))
      return "unavailable";
    const route = await request(new URL(check.path, origin), {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (
      route.status >= 500 ||
      (route.status >= 300 && route.status < 400) ||
      route.status === 401 ||
      route.status === 403
    )
      return "unavailable";
    return (
      check.action === "publish"
        ? route.status === 200
        : route.status === 404 || route.status === 410
    )
      ? "live"
      : "unavailable";
  } catch {
    return "unavailable";
  }
}
