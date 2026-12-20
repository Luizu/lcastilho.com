import { expect, test } from "@playwright/test";

test("editorial screens are separate, usable on mobile, and explicitly private", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/articles");
  await expect(page).toHaveURL(/\/articles$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const logo = page.getByRole("img", { name: "Luiz Castilho" });
  await expect(logo).toBeVisible();
  await expect(logo).toHaveJSProperty("complete", true);
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);

  await page.goto("/articles/7bfdb180-49ab-4ac4-8e31-5cc66a4e7b21");
  await expect(page).toHaveURL(/\/articles\/7bfdb180/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Quando repetir não pode duplicar.", exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);

  await page.goto("/metrics");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});

test("saving advances the private revision and stale edits do not overwrite it", async ({
  request,
  baseURL,
}) => {
  const headers = { origin: baseURL ?? "" };
  const initial = await request.post("/api/drafts", {
    headers,
    data: {
      locale: "pt-br",
      body: "Rascunho de teste isolado.",
      frontmatter: { title: "Rascunho local" },
    },
  });
  expect(initial.ok(), await initial.text()).toBeTruthy();
  const { draft } = await initial.json();
  const path = `/api/drafts/${draft.id}`;
  const edit = {
    expectedRevision: draft.revision,
    body: "Revisão atual.",
    frontmatter: draft.frontmatter,
  };

  const saved = await request.put(path, { headers, data: edit });
  expect(saved.ok(), await saved.text()).toBeTruthy();
  const current = (await saved.json()).draft;
  expect(current.revision).not.toBe(draft.revision);

  const stale = await request.put(path, { headers, data: { ...edit, body: "Versão obsoleta." } });
  expect(stale.status()).toBe(409);
  const latest = await request.get(path);
  expect((await latest.json()).draft.body).toBe("Revisão atual.");
  expect(latest.headers()["cache-control"]).toContain("no-store");
});
