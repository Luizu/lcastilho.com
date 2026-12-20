import { createPrivateKey, sign } from "node:crypto";
import { ApiError } from "./http";

const BASE = "https://api.github.com";
const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;
const BRANCH_PATTERN = /^(?!.*(?:\.\.|\/\/))[\w./-]+$/;

export interface GitFile {
  path: string;
  content: string;
  sha: string;
}

export interface GitChange {
  path: string;
  content: string | null;
}

function encodeSegmented(path: string): string {
  if (path.split("/").some((part) => !part || part === "." || part === "..")) {
    throw new ApiError(500, "invalid_repository_path", "Caminho de armazenamento inválido.");
  }
  return path.split("/").map(encodeURIComponent).join("/");
}

export function requireSetting(name: string): string {
  const value = process.env[name];
  if (!value) throw new ApiError(503, "not_configured", "A integração não está configurada.");
  return value;
}

const installationTokens = new Map<string, { token: string; expiresAt: number }>();

async function getInstallationToken(repo: string): Promise<string> {
  const installationToken = installationTokens.get(repo);
  if (installationToken && installationToken.expiresAt > Date.now() + 60_000)
    return installationToken.token;
  const appId = requireSetting("BACKOFFICE_GITHUB_APP_ID");
  const installId = requireSetting("BACKOFFICE_GITHUB_INSTALLATION_ID");
  const key = requireSetting("BACKOFFICE_GITHUB_PRIVATE_KEY").replaceAll("\\n", "\n");
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const signingInput =
    encode({ alg: "RS256", typ: "JWT" }) +
    "." +
    encode({ iat: now - 30, exp: now + 480, iss: appId });
  let jwt: string;
  try {
    jwt =
      signingInput +
      "." +
      sign("RSA-SHA256", Buffer.from(signingInput), createPrivateKey(key)).toString("base64url");
  } catch {
    throw new ApiError(503, "github_credentials_invalid", "A credencial do GitHub App é inválida.");
  }
  const response = await githubFetch(
    `/app/installations/${encodeURIComponent(installId)}/access_tokens`,
    jwt,
    {
      method: "POST",
      body: JSON.stringify({
        repositories: [repo.split("/")[1]],
        permissions: { contents: "write" },
      }),
    },
  );
  if (!response.ok)
    throw new ApiError(503, "github_token_unavailable", "Não foi possível autorizar o GitHub App.");
  const payload = (await response.json()) as { token: string; expires_at: string };
  installationTokens.set(repo, { token: payload.token, expiresAt: Date.parse(payload.expires_at) });
  return payload.token;
}

async function githubFetch(path: string, token: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/vnd.github+json");
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("X-GitHub-Api-Version", "2022-11-28");
  if (init?.body) headers.set("Content-Type", "application/json");
  return fetch(BASE + path, {
    ...init,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    redirect: "error",
  });
}

export function makeGitHubRepository(
  repo: string,
  branch: string,
  visibility: "private" | "public",
) {
  if (!REPO_PATTERN.test(repo) || !BRANCH_PATTERN.test(branch)) {
    throw new ApiError(503, "github_config_invalid", "A configuração do repositório é inválida.");
  }
  const repoPath = `/repos/${encodeSegmented(repo)}`;
  let checked = false;
  async function request(path: string, init?: RequestInit) {
    const token = await getInstallationToken(repo);
    if (!checked) {
      const res = await githubFetch(repoPath, token);
      if (!res.ok)
        throw new ApiError(
          503,
          "github_repo_unavailable",
          "O GitHub App não consegue acessar o repositório.",
        );
      const result = (await res.json()) as { visibility?: string; private?: boolean };
      if (
        (visibility === "private" &&
          (result.visibility !== "private" || result.private !== true)) ||
        (visibility === "public" && result.visibility !== "public")
      ) {
        throw new ApiError(
          503,
          "github_visibility_mismatch",
          "A visibilidade do repositório diverge da configuração do painel.",
        );
      }
      checked = true;
    }
    return githubFetch(path, token, init);
  }
  const target = (path: string, ref: string) =>
    `${repoPath}/contents/${encodeSegmented(path)}?ref=${encodeURIComponent(ref)}`;
  const fail = (status: number) =>
    new ApiError(503, "github_request_failed", `O GitHub não concluiu a operação (${status}).`);
  return {
    async head(): Promise<string> {
      const res = await request(`${repoPath}/git/ref/heads/${encodeSegmented(branch)}`);
      if (!res.ok) throw fail(res.status);
      const json = (await res.json()) as { object: { sha: string } };
      return json.object.sha;
    },
    async read(path: string, ref = branch): Promise<GitFile | null> {
      const res = await request(target(path, ref));
      if (res.status === 404) return null;
      if (!res.ok) throw fail(res.status);
      const result = (await res.json()) as {
        type: string;
        sha: string;
        content: string;
        encoding: string;
      };
      if (result.type !== "file" || result.encoding !== "base64") throw fail(422);
      return {
        path,
        sha: result.sha,
        content: Buffer.from(result.content, "base64").toString("utf8"),
      };
    },
    async directory(path: string, ref = branch): Promise<Array<{ path: string; sha: string }>> {
      const res = await request(target(path, ref));
      if (res.status === 404) return [];
      if (!res.ok) throw fail(res.status);
      const result = (await res.json()) as Array<{ type: string; path: string; sha: string }>;
      if (!Array.isArray(result)) throw fail(422);
      return result.filter(({ type }) => type === "file").map(({ path, sha }) => ({ path, sha }));
    },
    async history(
      path?: string,
      limit = 50,
    ): Promise<Array<{ sha: string; message: string; date: string }>> {
      const query = new URLSearchParams({ sha: branch, per_page: String(limit) });
      if (path) query.set("path", path);
      const res = await request(`${repoPath}/commits?${query.toString()}`);
      if (!res.ok) throw fail(res.status);
      const json = (await res.json()) as Array<{
        sha: string;
        commit: { message: string; committer: { date: string } };
      }>;
      return json.map(({ sha, commit }) => ({
        sha,
        message: commit.message,
        date: commit.committer.date,
      }));
    },
    async commit(
      expectedHead: string,
      changes: readonly GitChange[],
      headline: string,
      body?: string,
    ): Promise<string> {
      const additions = changes.flatMap(({ path, content }) =>
        content === null ? [] : [{ path, contents: Buffer.from(content).toString("base64") }],
      );
      const deletions = changes.flatMap(({ path, content }) =>
        content === null ? [{ path }] : [],
      );
      const res = await request("/graphql", {
        method: "POST",
        body: JSON.stringify({
          query:
            "mutation WriteBackofficeFiles($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }",
          variables: {
            input: {
              branch: { repositoryNameWithOwner: repo, branchName: branch },
              expectedHeadOid: expectedHead,
              message: { headline, ...(body ? { body } : {}) },
              fileChanges: { additions, deletions },
            },
          },
        }),
      });
      if (!res.ok) throw fail(res.status);
      const result = (await res.json()) as {
        data?: { createCommitOnBranch?: { commit?: { oid?: string } } };
        errors?: Array<{ type?: string; message?: string }>;
      };
      const sha = result.data?.createCommitOnBranch?.commit?.oid;
      if (sha) return sha;
      if (
        result.errors?.some(
          (error) =>
            error.type === "STALE_DATA" ||
            /expected branch to point|expected head/i.test(error.message ?? ""),
        )
      ) {
        throw new ApiError(409, "git_head_changed", "O repositório mudou durante a operação.");
      }
      if (result.errors?.length)
        throw new ApiError(
          422,
          "git_write_rejected",
          "O GitHub recusou o commit. As proteções do repositório não foram alteradas.",
        );
      throw fail(502);
    },
  };
}

export type GitHubRepository = ReturnType<typeof makeGitHubRepository>;

export function configuredGitHubRepositories(): {
  drafts: GitHubRepository;
  publicBlog: GitHubRepository;
} {
  const draftRepo = requireSetting("BACKOFFICE_GITHUB_DRAFT_REPO");
  const publicRepo = requireSetting("BACKOFFICE_GITHUB_PUBLIC_REPO");
  if (draftRepo.toLowerCase() === publicRepo.toLowerCase()) {
    throw new ApiError(
      503,
      "github_config_invalid",
      "Rascunhos e publicações exigem repositórios separados.",
    );
  }
  return {
    drafts: makeGitHubRepository(
      draftRepo,
      process.env.BACKOFFICE_GITHUB_DRAFT_BRANCH || "main",
      "private",
    ),
    publicBlog: makeGitHubRepository(
      publicRepo,
      process.env.BACKOFFICE_GITHUB_PUBLIC_BRANCH || "main",
      "public",
    ),
  };
}
