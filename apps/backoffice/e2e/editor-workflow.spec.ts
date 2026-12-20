import { expect, test } from "@playwright/test";

test("edits visual content, saves private Markdown, recovers a history revision and handles two tabs", async ({
  page,
  request,
  baseURL,
}) => {
  const headers = { origin: baseURL! },
    value = {
      locale: "en",
      frontmatter: { title: "Local browser check", translationKey: crypto.randomUUID() },
      body: "Original paragraph.",
    };
  const created = await request.post("/api/drafts", { headers, data: value });
  expect(created.ok()).toBeTruthy();
  const { draft } = await created.json();
  await page.goto("/articles/" + draft.id);
  const view = page.getByRole("textbox", { name: "Corpo do artigo" });
  await expect(view).toBeVisible();
  await view.fill("My edited paragraph.");
  await page.getByRole("button", { name: "Markdown", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Markdown do artigo" })).toHaveValue(
    "My edited paragraph.",
  );
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.getByRole("status")).toContainText("Revisão salva");
  await page.getByRole("button", { name: "Histórico", exact: true }).click();
  await page.getByRole("button", { name: "Abrir versão" }).last().click();
  await expect(page.locator("pre.rawPreview")).toHaveText("Original paragraph.");
  await page.getByRole("button", { name: "Restaurar como nova revisão" }).click();
  await expect(view).toHaveText("Original paragraph.");
  const { draft: latest } = await (await request.get("/api/drafts/" + draft.id)).json();
  await request.put("/api/drafts/" + draft.id, {
    headers,
    data: {
      expectedRevision: latest.revision,
      frontmatter: latest.frontmatter,
      body: "Other tab update.",
    },
  });
  await view.fill("Unsaved local edits.");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.getByText("Há uma revisão mais recente.")).toBeVisible();
  await expect(view).toHaveText("Unsaved local edits.");
});
test("manual translation stays separate, is reviewed before creating a sibling, and never changes original", async ({
  page,
  request,
  baseURL,
}) => {
  const key = crypto.randomUUID();
  const { draft } = await (
    await request.post("/api/drafts", {
      headers: { origin: baseURL! },
      data: {
        locale: "en",
        frontmatter: { title: "Original", translationKey: key },
        body: "Source body.",
      },
    })
  ).json();
  await page.goto("/articles/" + draft.id);
  await page.getByRole("button", { name: "Versão em português" }).click();
  await page.getByRole("button", { name: "Traduzir manualmente" }).click();
  await expect(page.getByRole("status")).toContainText("Proposta ainda não salva");
  await page.getByRole("textbox", { name: "Corpo do artigo" }).fill("Texto revisado.");
  await page.getByRole("button", { name: "Metadados", exact: true }).click();
  await page.getByLabel("Título", { exact: true }).fill("Traduzido");
  await page.getByLabel("Slug", { exact: true }).fill("traduzido");
  await page.getByRole("button", { name: "Aceitar como rascunho" }).click();
  await expect(page).not.toHaveURL(new RegExp(draft.id));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Traduzido");
  const { draft: original } = await (await request.get("/api/drafts/" + draft.id)).json();
  expect(original.body).toBe("Source body.");
  expect(original.revision).toBe(draft.revision);
});
