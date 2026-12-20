import { expect, test } from "@playwright/test";

test("keeps the same document, locale, theme and history when switching languages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en?from=test#experience");
  const root = page.locator("html");
  const switcher = page.getByTestId("locale-switcher");
  await page.getByTestId("theme-toggle").click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.evaluate(() => {
    document.documentElement.dataset.spaSentinel = "original-document";
  });

  await switcher.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/pt-br\?from=test#experience$/);
  await expect(root).toHaveAttribute("lang", "pt-BR");
  await expect(root).toHaveAttribute("data-spa-sentinel", "original-document");
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(page).toHaveTitle(/Engenheiro/i);

  await switcher.click();
  await expect(page).toHaveURL(/\/en\?from=test#experience$/);
  await expect(root).toHaveAttribute("lang", "en");
  await expect(root).toHaveAttribute("data-spa-sentinel", "original-document");

  await page.goBack();
  await expect(root).toHaveAttribute("lang", "pt-BR");
  await page.goForward();
  await expect(root).toHaveAttribute("lang", "en");
  await expect(root).toHaveAttribute("data-spa-sentinel", "original-document");
});

test("opens the translated case slug and can switch back via the in-content link", async ({
  page,
}) => {
  await page.goto("/en/cases/omnichannel-logistics-unified-commerce");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Omnichannel Logistics");
  await page.evaluate(() => {
    document.documentElement.dataset.spaSentinel = "original-document";
  });
  const switcher = page.getByTestId("locale-switcher");
  await expect(switcher).toHaveAttribute(
    "href",
    "/pt-br/cases/logistica-omnicanal-comercio-unificado",
  );
  await switcher.click();
  await expect(page).toHaveURL(/\/pt-br\/cases\/logistica-omnicanal-comercio-unificado$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Logística Omnicanal");

  await page
    .locator("main")
    .getByRole("link", { name: /Read this case in English|Ler este case em Inglês/i })
    .click();
  await expect(page).toHaveURL(/\/en\/cases\/omnichannel-logistics-unified-commerce$/);
  await expect(page.locator("html")).toHaveAttribute("data-spa-sentinel", "original-document");
});

for (const paths of [
  {
    en: "/en/cases/omnichannel-logistics-unified-commerce",
    pt: "/pt-br/cases/logistica-omnicanal-comercio-unificado",
    enId: "idempotent-one-click-dispatch",
    ptId: "expedicao-idempotente-em-acao-unica",
  },
  {
    en: "/en/blog/fixing-postgres-race-conditions-and-retry-storms",
    pt: "/pt-br/blog/resolvendo-race-conditions-postgres-e-retry-storms",
    enId: "stopping-the-500-request-retry-storm",
    ptId: "parando-a-tempestade-de-500-retentativas",
  },
]) {
  test(`translates a published section link in both directions: ${paths.en}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${paths.en}?from=screening#${paths.enId}`);
    await expect(page.locator(`#${paths.enId}`)).toBeInViewport();
    await page.evaluate(() => {
      document.documentElement.dataset.spaSentinel = "original-document";
    });

    const switcher = page.getByTestId("locale-switcher");
    await expect(switcher).toHaveAttribute("href", paths.pt);
    await switcher.click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === paths.pt &&
        url.search === "?from=screening" &&
        url.hash === `#${paths.ptId}`,
    );
    await expect(page.locator(`#${paths.ptId}`)).toBeInViewport();

    await page
      .locator("main")
      .getByRole("link", { name: /Read this (case|article) in English/i })
      .click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === paths.en &&
        url.search === "?from=screening" &&
        url.hash === `#${paths.enId}`,
    );
    await expect(page.locator(`#${paths.enId}`)).toBeInViewport();
    await expect(page.locator("html")).toHaveAttribute("data-spa-sentinel", "original-document");
  });
}

test("drops an unknown fragment instead of carrying it to the translated article", async ({
  page,
}) => {
  await page.goto("/en/cases/omnichannel-logistics-unified-commerce#old-unknown-fragment");
  const switcher = page.getByTestId("locale-switcher");
  await expect(switcher).toHaveAttribute(
    "href",
    "/pt-br/cases/logistica-omnicanal-comercio-unificado",
  );
  await switcher.click();
  await expect(page).toHaveURL(/\/pt-br\/cases\/logistica-omnicanal-comercio-unificado$/);
});
