import { expect, test } from "@playwright/test";

test("dispatch exhibit animates relevant art, not the headline, and links to the localized case", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pt-br");
  const exhibit = page.getByTestId("hero-dispatch");
  await expect(page.getByRole("heading", { level: 1, name: "Luiz Castilho." })).toBeVisible();
  await expect(exhibit.getByText("Etapas para despachar um pedido")).toBeVisible();
  expect(
    await exhibit.evaluate((node) =>
      node
        .getAnimations({ subtree: true })
        .some((a) => a instanceof CSSAnimation && a.animationName.includes("dispatch-draw")),
    ),
  ).toBe(true);
  await exhibit.getByRole("link", { name: "Veja como o despacho mudou" }).click();
  await expect(page).toHaveURL(/\/pt-br\/cases\/logistica-omnicanal-comercio-unificado$/);
});

test("hero stays readable at 390px without JavaScript or motion", async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error("Missing base URL");
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  await page.goto("/en");
  const exhibit = page.getByTestId("hero-dispatch");
  await expect(exhibit.getByText("Steps to dispatch an order")).toBeVisible();
  await expect(exhibit.getByRole("link")).toHaveAttribute(
    "href",
    "/en/cases/omnichannel-logistics-unified-commerce",
  );
  expect(await exhibit.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.close();
});

for (const [locale, surface, title, slug] of [
  ["en", "", "Related articles", "fixing-postgres-race-conditions-and-retry-storms"],
  ["pt-br", "/about", "Artigos relacionados", "resolvendo-race-conditions-postgres-e-retry-storms"],
] as const) {
  test(`${locale}: only Stefanini surfaces the localized payment article on ${surface || "home"}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${locale}${surface}#career-1`);
    const related = page.getByTestId("experience-reading");
    await expect(related).toHaveCount(1);
    await expect(page.locator("#career-1").getByTestId("experience-reading")).toHaveCount(1);
    await expect(related.getByRole("heading", { name: title })).toBeVisible();
    await expect(related.getByRole("link")).toHaveCount(1);
    const link = related.getByRole("link");
    await expect(link).toHaveAttribute("href", `/${locale}/blog/${slug}`);
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/${locale}/blog/${slug}$`));
  });
}
