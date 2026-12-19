import { expect, test } from "@playwright/test";

test("portfolio pages no longer surface assistant or console controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of [
    "/en",
    "/pt-br/about",
    "/en/cases/omnichannel-logistics-unified-commerce",
    "/pt-br/blog/resolvendo-race-conditions-postgres-e-retry-storms",
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("button", { name: /console|ask ai|perguntar[a-z ]* à ia|assistente de ia/i }),
    ).toHaveCount(0);
    await expect(page.getByTestId("assistant-drawer-dialog")).toHaveCount(0);
  }
});

test("the mobile menu keeps the CV but does not advertise the portfolio console", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  await page.getByTestId("mobile-nav-toggle").click();
  const menu = page.getByTestId("mobile-nav-panel");
  await expect(menu.getByRole("button", { name: /console|assistant/i })).toHaveCount(0);
  await expect(menu.getByRole("link", { name: /cv|resume/i })).toBeVisible();
});

test("search has no assistant action and still finds the production AI case", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Control+KeyK");
  const palette = page.getByTestId("command-palette-dialog");
  await expect(palette.getByRole("option", { name: /Ask AI Assistant/i })).toHaveCount(0);
  await palette.getByRole("combobox").fill("OpenSearch");
  const result = palette.getByRole("option", { name: /AI Discovery Search/i });
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/\/en\/cases\/ai-discovery-search$/);
});
