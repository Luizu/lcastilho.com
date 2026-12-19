import { expect, test } from "@playwright/test";

for (const [locale, heading] of [
  ["en", "Commerce that works on the store floor."],
  ["pt-br", "Do checkout ao chão de loja."],
] as const) {
  test(`${locale}: keyboard career index jumps to the next employer`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.goto(`/${locale}#experience`);
    const stories = page.getByTestId("experience-story");
    await expect(stories.first()).toContainText(heading);
    await expect(stories.first().getByTestId("experience-card")).toHaveCount(4);
    const index = page.getByTestId("career-studio").getByRole("navigation");
    const pecege = index.getByRole("link", { name: /Pecege/ });
    await pecege.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#career-2$/);
    await expect(stories.nth(1).getByRole("heading").first()).toBeInViewport();
    await expect(stories.nth(1).getByText("+40%")).toBeVisible();
    await expect(stories.first().locator("svg path").first()).toHaveCSS("animation-name", /etch/);
    await page.goto(`/${locale}/about`);
    await expect(page.getByTestId("career-studio").getByRole("link")).toHaveCount(5);
    await expect(page.getByRole("heading", { name: "UniCesumar" })).toBeVisible();
  });
  test(`${locale}: mobile uses stacked cards and reduced motion remains readable`, async ({
    browser,
    baseURL,
  }) => {
    if (!baseURL) throw new Error("Playwright base URL is required");
    for (const reduced of [false, true]) {
      const page = await browser.newPage({
        baseURL,
        viewport: { width: 390, height: 844 },
        javaScriptEnabled: !reduced,
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      await page.goto(`/${locale}#experience`);
      const section = page.locator("#experience");
      const cards = page.getByTestId("experience-story").first().getByTestId("experience-card");
      await expect(cards).toHaveCount(4);
      await expect(cards.first()).toContainText("3 → 1");
      await expect(cards.nth(1)).toContainText("155 → 39 ms");
      await expect(cards.first().locator("svg path").first()).toHaveCSS(
        "animation-name",
        reduced ? "none" : /etch/,
      );
      await cards.last().scrollIntoViewIfNeeded();
      await expect(cards.last()).toBeInViewport({ ratio: 0.8 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        390,
      );
      await expect(section.locator('a[href$=".pdf"]')).toHaveCount(2);
      await page.close();
    }
  });
}

test("the shared header docks without losing site controls", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto("/en");
  const header = page.getByTestId("site-header");
  const initial = await header.evaluate((element) => getComputedStyle(element).borderBottomColor);
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" }));
  await expect
    .poll(() => header.evaluate((element) => getComputedStyle(element).borderBottomColor))
    .not.toBe(initial);
  await expect(header).toBeInViewport();
  await expect(header.getByTestId("brand-home-link")).toBeVisible();
  await expect(header.getByTestId("locale-switcher")).toBeVisible();
  await expect(header.getByTestId("theme-toggle")).toBeVisible();
  await expect(header.getByRole("link", { name: /CV|resume/i })).toBeVisible();
});
