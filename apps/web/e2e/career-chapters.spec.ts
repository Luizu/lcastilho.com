import { expect, test } from "@playwright/test";

for (const [locale, heading] of [
  ["en", "Commerce that works on the store floor."],
  ["pt-br", "Do checkout ao chão de loja."],
] as const) {
  test(`${locale}: vertical scroll drives the desktop experience rail`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.goto(`/${locale}`);
    const story = page.getByTestId("experience-story").first();
    await expect(story).toContainText(heading);
    const runway = story.getByTestId("experience-runway");
    const rail = story.getByTestId("experience-rail");
    const card = story.getByTestId("experience-card").last();
    const readAt = async (fraction: number) => {
      await runway.evaluate((node, f) => {
        const { top, height } = node.getBoundingClientRect();
        window.scrollTo({
          top: window.scrollY + top + (height - innerHeight) * f,
          behavior: "instant",
        });
      }, fraction);
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      return rail.evaluate((r) => {
        const transform = getComputedStyle(r).transform;
        return {
          x: transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41,
          top: r.getBoundingClientRect().top,
        };
      });
    };
    const start = await readAt(0.03);
    const middle = await readAt(0.5);
    const end = await readAt(0.98);
    expect(middle.x).toBeLessThan(start.x - 150);
    expect(end.x).toBeLessThan(middle.x - 150);
    expect(Math.abs(end.top - middle.top)).toBeLessThan(4);
    await expect(card).toBeInViewport({ ratio: 0.85 });
    await page.goto(`/${locale}/about`);
    await expect(page.getByTestId("experience-story")).toHaveCount(2);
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
      await expect(cards.first()).toHaveCSS("animation-name", reduced ? "none" : /settle/);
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
