import { expect, test } from "@playwright/test";

for (const [locale, heading, logistics] of [
  ["en", "White-label e-commerce", "omnichannel-logistics-unified-commerce"],
  ["pt-br", "E-commerce white-label", "logistica-omnicanal-comercio-unificado"],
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
        node.setAttribute("data-observed", `${node.getAttribute("data-observed") ?? ""} ${phase}`);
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

test("each company has balanced delivery cards; art starts only when that card enters the pinned frame", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pt-br#career-1");
  await expect(page.getByTestId("career-stage")).toHaveAttribute("data-pinned", "");
  const stories = page.getByTestId("experience-story");
  await expect(stories).toHaveCount(5);
  const index = page.getByTestId("career-index");
  for (const [i, company] of ["Stefanini", "Pecege", "FunderPro", "PRTE", "Tastefy"].entries()) {
    await index.getByRole("link", { name: new RegExp(company) }).click();
    const cards = stories.nth(i).getByTestId("experience-card");
    expect(await cards.count()).toBeGreaterThanOrEqual(2);
    const first = cards.first();
    await expect(first).toHaveAttribute("data-revealed", "");
    await expect(first.locator("svg")).toHaveCount(1);
    const [a, b] = await cards.evaluateAll((nodes) =>
      nodes.slice(0, 2).map((node) => node.getBoundingClientRect().toJSON()),
    );
    if (!a || !b) throw new Error("Missing a delivery card");
    expect(Math.abs(a.y - b.y)).toBeLessThan(1);
    expect(Math.abs(a.width - b.width)).toBeLessThan(1);
    expect(Math.abs(a.height - b.height)).toBeLessThan(1);
  }
  await expect(page.getByRole("heading", { name: "Cases de engenharia" })).toHaveCount(1);
  await expect(page.getByText("Como entrego software com IA sem perder rigor")).toHaveCount(0);
  await expect(page.getByTestId("hero-console-trigger")).toHaveCount(0);
});

test("theme iris starts at its button in both directions and respects reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pt-br");
  const html = page.locator("html");
  const trigger = page.getByTestId("theme-toggle");
  const box = await trigger.boundingBox();
  if (!box) throw new Error("The theme button is unavailable");
  for (const theme of ["light", "dark"]) {
    await trigger.click();
    await expect(html).toHaveAttribute("data-theme-motion", "iris");
    const snapshot = await html.evaluate((node) => ({
      origin: node.style.getPropertyValue("--theme-origin"),
      radius: Number.parseFloat(node.style.getPropertyValue("--theme-radius")),
    }));
    expect(snapshot.origin).toBe(`${box.x + box.width / 2}px ${box.y + box.height / 2}px`);
    expect(snapshot.radius).toBeGreaterThan(1000);
    await expect(html).not.toHaveAttribute("data-theme-motion", /./);
    expect((await html.getAttribute("data-theme")) ?? "dark").toBe(theme);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(html).not.toHaveAttribute("data-theme-motion", /./);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("Back between company anchors does not trigger a route curtain", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto("/en#experience");
  const curtain = page.getByTestId("route-curtain");
  await curtain.evaluate((node) => {
    const observer = new MutationObserver(() => {
      if (node.hasAttribute("data-phase")) node.setAttribute("data-animated", "");
    });
    observer.observe(node, { attributes: true, attributeFilter: ["data-phase"] });
  });

  const index = page.getByTestId("career-index");
  const pecege = index.getByRole("link", { name: /Pecege/ });
  const funderPro = index.getByRole("link", { name: /FunderPro/ });
  const pecegeHref = await pecege.getAttribute("href");
  await pecege.click();
  await funderPro.click();
  await expect(funderPro).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(page).toHaveURL((url) => url.hash === pecegeHref);
  await expect(pecege).toHaveAttribute("aria-current", "location");
  await expect(curtain).not.toHaveAttribute("data-animated", "");
});
