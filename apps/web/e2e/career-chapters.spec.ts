import { expect, test } from "@playwright/test";

for (const [locale, heading, logistics] of [
  ["en", "Commerce that works on the store floor.", "omnichannel-logistics-unified-commerce"],
  ["pt-br", "Do checkout ao chão de loja.", "logistica-omnicanal-comercio-unificado"],
] as const) {
  test(`${locale}: desktop pins the career frame while the content box moves vertically`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.goto(`/${locale}#career-1`);
    const frame = page.getByTestId("career-frame");
    const stage = page.getByTestId("career-stage");
    const box = page.getByTestId("career-movement");
    await expect(stage).toHaveAttribute("data-pinned", "");
    await expect(page.getByTestId("experience-story").first()).toContainText(heading);
    const read = async (distance: number) => {
      await stage.evaluate(
        (node, distance) =>
          window.scrollTo({
            top: scrollY + node.getBoundingClientRect().top - 90 + distance,
            behavior: "instant",
          }),
        distance,
      );
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      return {
        top: (await frame.boundingBox())?.y ?? 0,
        transform: await box.evaluate(
          (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42,
        ),
      };
    };
    const first = await read(30),
      next = await read(230);
    expect(Math.abs(first.top - next.top)).toBeLessThan(4);
    expect(next.transform).toBeLessThan(first.transform - 140);
    const pecege = page.getByTestId("career-index").getByRole("link", { name: /Pecege/ });
    await pecege.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#career-2$/);
    await expect(page.locator("#career-2")).toBeFocused();
    await expect(pecege).toHaveAttribute("aria-current", "location");
    await expect
      .poll(() => page.locator("#career-2").evaluate((node) => node.getBoundingClientRect().top))
      .toBeLessThan(160);
    await page.goto(`/${locale}/about#career-2`);
    await expect(page.getByTestId("career-stage")).toHaveAttribute("data-pinned", "");
    await expect
      .poll(() =>
        page
          .locator("#career-2")
          .evaluate((node) => Math.abs(node.getBoundingClientRect().top - 90)),
      )
      .toBeLessThan(32);

    await page.goto(`/${locale}/cases/${logistics}`);
    const mast = page.getByTestId("case-mast");
    await expect(mast).toContainText("3 → 1");
    await expect(mast).toContainText(/349/);
    await expect(mast).not.toContainText("−66%");
    await expect(page.getByTestId("table-of-contents")).toBeVisible();
  });
}
test("mobile and reduced motion keep normal vertical flow and accessible static values", async ({
  browser,
  baseURL,
}) => {
  if (!baseURL) throw new Error("Missing base URL");
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 844 },
  ]) {
    const page = await browser.newPage({
      baseURL,
      viewport,
      reducedMotion: "reduce",
      javaScriptEnabled: viewport.width > 400,
    });
    await page.goto("/pt-br#experience");
    await expect(page.getByTestId("career-stage")).not.toHaveAttribute("data-pinned", "");
    await expect(page.getByTestId("career-movement")).toHaveCSS("transform", "none");
    const first = page.getByTestId("experience-card").first();
    await expect(first.getByTestId("metric-visual")).toHaveText("1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    );
    await page.close();
  }
});
test("numbers count from a measured starting value and settle on their real outcome", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto("/en");
  const observed = page.getByTestId("hero-kpi-band").getByTestId("metric-visual").first();
  await observed.scrollIntoViewIfNeeded();
  await expect(observed).toHaveAttribute("data-counting", "");
  await expect(observed).toHaveText("349");
  await expect(observed).not.toHaveAttribute("data-counting", "");
});
test("route curtain runs on navigation and back, never under reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto("/en");
  const curtain = page.getByTestId("route-curtain");
  await curtain.evaluate((node) => {
    const event = new MutationObserver(() => {
      const phase = node.getAttribute("data-phase");
      if (phase)
        node.setAttribute(
          "data-observed",
          (node.getAttribute("data-observed") ?? "") + " " + phase,
        );
    });
    event.observe(node, { attributes: true, attributeFilter: ["data-phase"] });
  });
  await page.locator("header").getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/blog$/);
  await expect(curtain).toHaveAttribute("data-observed", /leaving.*arriving/);
  await page.goBack();
  await expect(page).toHaveURL(/\/en$/);
  await expect(curtain).toHaveAttribute("data-observed", /arriving.*arriving/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(curtain).not.toHaveAttribute("data-phase", /./);
  const last = await curtain.getAttribute("data-observed");
  await page.locator("header").getByRole("link", { name: "Cases", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/cases$/);
  await expect(curtain).toHaveAttribute("data-observed", last ?? "");
});
