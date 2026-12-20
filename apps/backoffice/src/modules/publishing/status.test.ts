import { expect, test, vi } from "vitest";
import { checkProductionStatus } from "./vercel";

const config = { token: "fixture", projectId: "prj_site", origin: "https://portfolio.example" };
const commit = "f".repeat(40);
const ready = {
  uid: "dpl_expected",
  state: "READY",
  target: "production",
  meta: { githubCommitSha: commit },
};
const opts = { commit, path: "/pt-br/blog/teste", action: "publish" as const };

function put(json: unknown) {
  return Response.json(json);
}
function fake(...responses: Response[]) {
  return vi.fn(async () => responses.shift() ?? new Response(null, { status: 500 }));
}

test("a READY deployment for another commit is not ours", async () => {
  const request = fake(
    put({ deployments: [{ ...ready, meta: { githubCommitSha: "z".repeat(40) } }] }),
  );
  expect(await checkProductionStatus(config, opts, request)).toBe("awaiting_deploy");
  expect(request).toHaveBeenCalledTimes(1);
});
test("a READY deployment still needs the exact production alias and article", async () => {
  const request = fake(
    put({ deployments: [ready] }),
    put({ aliases: [{ alias: "preview.example" }] }),
  );
  expect(await checkProductionStatus(config, opts, request)).toBe("unavailable");
  const verified = fake(
    put({ deployments: [ready] }),
    put({ aliases: [{ alias: "portfolio.example" }] }),
    new Response("ok"),
  );
  expect(await checkProductionStatus(config, opts, verified)).toBe("live");
});
test("distinguishes failed deployments from stale or unavailable API results", async () => {
  expect(
    await checkProductionStatus(
      config,
      opts,
      fake(put({ deployments: [{ ...ready, state: "ERROR" }] })),
    ),
  ).toBe("failed_deploy");
  expect(await checkProductionStatus(config, opts, fake(new Response(null, { status: 403 })))).toBe(
    "unavailable",
  );
});
test("unpublishing verifies a 404 from production", async () => {
  const request = fake(
    put({ deployments: [ready] }),
    put({ aliases: [{ alias: "portfolio.example" }] }),
    new Response(null, { status: 404 }),
  );
  expect(await checkProductionStatus(config, { ...opts, action: "unpublish" }, request)).toBe(
    "live",
  );
});

test("production outage or redirect does not say the deploy was verified", async () => {
  for (const status of [302, 503]) {
    const request = fake(
      put({ deployments: [ready] }),
      put({ aliases: [{ alias: "portfolio.example" }] }),
      new Response(null, { status }),
    );
    expect(await checkProductionStatus(config, opts, request)).toBe("unavailable");
  }
});
