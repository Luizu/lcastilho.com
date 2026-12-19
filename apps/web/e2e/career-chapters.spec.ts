import { expect, test } from "@playwright/test";

for (const [locale, title] of [
  ["en", "From checkout to the store floor"],
  ["pt-br", "Do checkout à operação da loja"],
] as const) {
  for (const width of [390, 1280]) {
    test(`career chapters: ${locale}, ${width}px, static and readable`, async ({
      browser,
      baseURL,
    }) => {
      if (!baseURL) throw new Error("The Playwright project requires baseURL");
      const page = await browser.newPage({
        baseURL,
        viewport: { width, height: 844 },
        javaScriptEnabled: false,
        reducedMotion: "reduce",
      });
      await page.goto(`/${locale}#experience`);
      const section = page.locator("#experience");
      const chapters = section.getByRole("article");
      await expect(chapters).toHaveCount(2);
      await expect(chapters.first().getByRole("heading", { name: title })).toBeVisible();
      await expect(chapters.first()).toContainText("155 ms");
      await expect(chapters.first()).toContainText("39 ms");
      await expect(chapters.nth(1)).toContainText("+40%");
      await expect(section.getByRole("listitem")).toHaveCount(3);
      await expect(section.locator('a[href$=".pdf"]')).toHaveCount(2);
      await expect(section.locator(`a[href="/${locale}/about"]`)).toHaveCount(1);
      const left = await chapters.first().locator("header").boundingBox();
      const right = await chapters.first().getByRole("heading", { name: title }).boundingBox();
      if (!left || !right) throw new Error("Missing chapter layout");
      if (width < 768) expect(right.y).toBeGreaterThanOrEqual(left.y + left.height - 1);
      else expect(right.x).toBeGreaterThanOrEqual(left.x + left.width - 1);
      const box = await section.boundingBox();
      expect(box?.width).toBeLessThanOrEqual(width);
      const ink = section.locator("figure i").last();
      await expect(ink).toHaveCSS("animation-name", "none");
      await page.close();
    });
  }
}
