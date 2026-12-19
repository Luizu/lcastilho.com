import { expect, test } from "@playwright/test";

test("the centered name precedes the narrative and the two lines reveal in scroll order", async ({
  page,
}) => {
  const viewport = { width: 1440, height: 900 };
  await page.setViewportSize(viewport);
  await page.goto("/pt-br");
  const stage = page.getByTestId("hero-name-stage");
  const name = stage.getByRole("heading", { name: "Luiz Castilho." });
  await expect(name).toBeInViewport();
  const box = await name.boundingBox();
  if (!box) throw new Error("Missing opening name");
  expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThan(3);
  expect(Math.abs(box.y + box.height / 2 - viewport.height / 2)).toBeLessThan(95);
  await expect(page.getByTestId("hero-narrative")).not.toBeInViewport();
  await expect(page.getByTestId("hero-kpi-band")).not.toBeInViewport();
  await expect(page.getByTestId("hero-dispatch")).toHaveCount(0);

  const title = page.getByTestId("hero-narrative").getByRole("heading", { level: 2 });
  const move = async (ratio: number) =>
    title.evaluate(async (el, ratio) => {
      window.scrollTo({
        top: window.scrollY + el.getBoundingClientRect().top - innerHeight * ratio,
        behavior: "instant",
      });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return Array.from(el.querySelectorAll("span"), (node) =>
        Number(getComputedStyle(node).opacity),
      );
    }, ratio);
  const [leading, following] = await move(0.69);
  expect(leading).toBeGreaterThan(following ?? 1);
  const settled = await move(0.12);
  expect(settled).toEqual([1, 1]);
  await page.getByRole("link", { name: "Explorar cases ↓" }).click();
  await expect(page).toHaveURL(/#cases$/);
});

test("at 390px the first screen is the centered name and the story is readable without motion or JS", async ({
  browser,
  baseURL,
}) => {
  if (!baseURL) throw new Error("Missing base URL");
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  await page.goto("/en");
  const stage = page.getByTestId("hero-name-stage");
  const name = stage.getByRole("heading", { name: "Luiz Castilho." });
  const box = await name.boundingBox();
  if (!box) throw new Error("Missing opening name");
  expect(Math.abs(box.x + box.width / 2 - 195)).toBeLessThan(3);
  expect(Math.abs(box.y + box.height / 2 - 422)).toBeLessThan(83);
  await expect(page.getByTestId("hero-narrative")).not.toBeInViewport();
  await expect(page.getByTestId("hero-kpi-band")).not.toBeInViewport();
  await stage.getByRole("link", { name: "A little about my work" }).click();
  await expect(page).toHaveURL(/#intro$/);
  const title = page
    .getByTestId("hero-narrative")
    .getByRole("heading", { name: "From payment to dispatch." });
  await expect(title).toBeVisible();
  expect(await title.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(page.getByTestId("hero-resume-cta")).toHaveAttribute("href", /\.pdf$/);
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
