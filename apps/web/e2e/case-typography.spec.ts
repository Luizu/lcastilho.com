import { expect, type Locator, test } from "@playwright/test";

async function expectTitleRoom(heading: Locator) {
  const spacing = await heading.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      leading: Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize),
      gap:
        (node.nextElementSibling?.getBoundingClientRect().top ?? 0) -
        node.getBoundingClientRect().bottom,
    };
  });
  expect(spacing.leading).toBeGreaterThanOrEqual(1.05);
  expect(spacing.gap).toBeGreaterThanOrEqual(12);
}

async function expectScoreRoom(surface: Locator) {
  const metrics = surface.locator("dl > div");
  expect(await metrics.count()).toBeGreaterThan(0);
  for (const item of await metrics.all()) {
    const space = await item.evaluate((node) => {
      const value = node.querySelector("dt");
      const label = node.querySelector("dd");
      if (!value || !label) return null;
      const box = value.getBoundingClientRect();
      const labelBox = label.getBoundingClientRect();
      const walker = document.createTreeWalker(value, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let spilled = false;
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (text.parentElement?.closest(".sr-only, .metric-reserve")) continue;
        range.selectNodeContents(text);
        for (const ink of range.getClientRects()) {
          if (ink.width && (ink.left < box.left - 1 || ink.right > box.right + 1)) spilled = true;
        }
      }
      return { gap: labelBox.top - box.bottom, spilled };
    });
    expect(space?.gap).toBeGreaterThanOrEqual(7);
    expect(space?.spilled).toBe(false);
  }
}

for (const { locale, filter, slug } of [
  { locale: "pt-br", filter: "IA & Busca", slug: "busca-descoberta-ia" },
  { locale: "en", filter: "AI & Search", slug: "ai-discovery-search" },
]) {
  for (const width of [320, 850, 1440]) {
    test(`${locale} at ${width}px: editorial titles and metrics have room on every case surface`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}#cases`);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));

      await expectTitleRoom(page.locator("#cases h2").first());
      const lead = page.getByTestId("case-lead");
      await expectScoreRoom(lead);
      const metric = lead.locator("dt").first();
      await expect(metric).toHaveCSS("font-family", /Georgia/);
      const size = await metric.evaluate((node) =>
        Number.parseFloat(getComputedStyle(node).fontSize),
      );
      // Keep the approved display scale where these short, numeric metrics already fit.
      expect(size).toBeCloseTo(Math.min(68, Math.max(37.6, width * 0.045)), 1);
      if (width >= 850) {
        const labelOffset = await lead.evaluate((node) => {
          const labels = node.querySelectorAll(":scope > div > span:first-child");
          const [context, score] = labels;
          if (!context || !score) throw new Error("Missing lead labels");
          return Math.abs(context.getBoundingClientRect().top - score.getBoundingClientRect().top);
        });
        expect(labelOffset).toBeLessThanOrEqual(1);
      }

      await page.getByRole("button", { name: filter, exact: true }).click();
      await expectScoreRoom(page.getByTestId("case-lead"));

      await page.goto(`/${locale}/cases`);
      await expectTitleRoom(page.getByRole("heading", { level: 1 }));
      await expectScoreRoom(page.getByTestId("case-lead"));

      await page.goto(`/${locale}/cases/${slug}`);
      const mast = page.getByTestId("case-mast");
      await expectTitleRoom(mast.getByRole("heading", { level: 1 }));
      await expectScoreRoom(mast);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }
}
