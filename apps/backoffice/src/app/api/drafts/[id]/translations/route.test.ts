import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApiError } from "@/modules/http";
import { POST } from "./route";

const f = vi.hoisted(() => ({ auth: vi.fn(), get: vi.fn(), provider: vi.fn() }));
vi.mock("@/modules/auth/access", () => ({ assertAdminMutation: f.auth }));
vi.mock("@/modules/drafts/service", () => ({ getDraft: f.get }));
const key = "test-owner-only-key";
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("BACKOFFICE_TRANSLATION_API_KEY", key);
  vi.stubGlobal("fetch", f.provider);
  f.auth.mockResolvedValue({ demo: false });
  f.get.mockResolvedValue({
    revision: "rev",
    locale: "en",
    body: "Secret private body",
    frontmatter: { title: "My title", summary: "Secret private summary", slug: "private-slug" },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function invoke(fields: string[], rev = "rev") {
  return POST(
    new Request("http://localhost/api", {
      method: "POST",
      body: JSON.stringify({ expectedRevision: rev, fields }),
    }),
    { params: Promise.resolve({ id: "test" }) },
  );
}
test("rejects unauthenticated mutations before reading any content", async () => {
  f.auth.mockRejectedValue(new ApiError(401, "unauthorized", "Entre."));
  expect((await invoke(["title"])).status).toBe(401);
  expect(f.get).not.toHaveBeenCalled();
});
test("stale original and missing editor key do not call the provider", async () => {
  expect((await invoke(["title"], "old")).status).toBe(409);
  vi.stubEnv("BACKOFFICE_TRANSLATION_API_KEY", "");
  expect((await invoke(["body"])).status).toBe(503);
  expect(f.provider).not.toHaveBeenCalled();
});
test("only selected fields go to provider, keys stay server-side, result is private and not saved", async () => {
  f.provider.mockResolvedValue(
    Response.json({
      choices: [{ message: { content: JSON.stringify({ translations: ["Meu título"] }) } }],
    }),
  );
  const response = await invoke(["title"]);
  expect(response.status).toBe(200);
  const sent = f.provider.mock.calls[0]?.[1];
  expect(sent?.body).toContain("My title");
  expect(sent?.body).not.toContain("private");
  expect(sent?.headers.Authorization).toBe("Bearer " + key);
  const json = await response.text();
  expect(json).toContain("Meu título");
  expect(json).not.toContain(key);
  expect(json).not.toContain("Secret private");
  expect(response.headers.get("Cache-Control")).toContain("no-store");
});
