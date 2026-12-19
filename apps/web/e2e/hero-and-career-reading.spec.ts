import { expect, test } from "@playwright/test";

test("the component name becomes plain text, then hands off to the role during native scroll", async ({
  page,
}) => {
  const viewport = { width: 1440, height: 900 };
  await page.setViewportSize(viewport);
  await page.goto("/pt-br");
  const sequence = page.getByTestId("hero-sequence");
  const stage = page.getByTestId("hero-stage");
  const name = page.getByRole("heading", { name: "Luiz Castilho", exact: true });
  const role = page.getByRole("heading", {
    name: "Engenheiro Full Stack Sênior & IA",
    exact: true,
  });
  await expect(sequence).toHaveAttribute("data-scene", "component");
  await expect(name).toBeInViewport();
  await expect(name).toContainText("<LuizCastilho />");
  const box = await name.boundingBox();
  if (!box) throw new Error("Missing opening name");
  expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThan(3);
  await expect(page.getByTestId("hero-narrative")).not.toBeInViewport();
  await expect(page.getByTestId("hero-kpi-band")).not.toBeInViewport();

  const sample = (progress: number) =>
    sequence.evaluate(async (outer, progress) => {
      const frame = outer.querySelector<HTMLElement>('[data-testid="hero-stage"]');
      const bracket = outer.querySelector<HTMLElement>('[data-testid="hero-bracket"]');
      const gap = outer.querySelector<HTMLElement>('[data-testid="hero-name-gap"]');
      const name = outer.querySelector<HTMLElement>('[data-testid="hero-name-stage"]');
      const role = outer.querySelector<HTMLElement>('[data-testid="hero-role-stage"]');
      if (!frame || !bracket || !role || !gap || !name) throw new Error("Missing opening pieces");
      const top = Number.parseFloat(getComputedStyle(frame).top);
      scrollTo({
        top:
          scrollY +
          outer.getBoundingClientRect().top -
          top +
          progress * (outer.getBoundingClientRect().height - frame.offsetHeight),
        behavior: "instant",
      });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return {
        bracket: Number(getComputedStyle(bracket).opacity),
        gap: gap.getBoundingClientRect().width,
        role: Number(getComputedStyle(role).opacity),
        roleY: role.getBoundingClientRect().top,
        name: Number(getComputedStyle(name).opacity),
        frameY: frame.getBoundingClientRect().top,
      };
    }, progress);
  const start = await sample(0);
  const middle = await sample(0.35);
  const blend = await sample(0.6);
  const end = await sample(0.96);
  expect(start.bracket).toBe(1);
  expect(middle.bracket).toBeLessThan(0.02);
  expect(middle.gap).toBeGreaterThan(12);
  expect(middle.name).toBeGreaterThan(0.9);
  expect(blend.role).toBeGreaterThan(0);
  expect(blend.role).toBeLessThan(1);
  expect(end.role).toBe(1);
  expect(end.name).toBe(0);
  expect(blend.roleY - end.roleY).toBeGreaterThan(20);
  expect(Math.abs(end.frameY - middle.frameY)).toBeLessThan(2);
  await expect(role).toBeInViewport();
  expect((await sample(0.1)).role).toBe(0);
  await expect(stage.getByRole("link", { name: "Um pouco do meu trabalho" })).toBeVisible();
  await stage.getByRole("link", { name: "Um pouco do meu trabalho" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#intro$/);
  await page.getByRole("link", { name: "Explorar cases ↓" }).click();
  await expect(page).toHaveURL(/#cases$/);
  await page.goto("/en#cases");
  await expect
    .poll(() =>
      page.locator("#cases").evaluate((node) => Math.abs(node.getBoundingClientRect().top - 96)),
    )
    .toBeLessThan(35);
});

test("the scroll runway is longer on desktop and moderately longer on mobile", async ({ page }) => {
  for (const [width, height, min, max] of [
    [1440, 900, 1.45, 1.65],
    [390, 844, 1.25, 1.4],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/pt-br");
    const sequence = page.getByTestId("hero-sequence");
    await expect(sequence).toHaveAttribute("data-enhanced", "");
    const ratio = await sequence.evaluate((outer) => {
      const stage = outer.querySelector('[data-testid="hero-stage"]');
      if (!stage) throw new Error("Opening stage not found");
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      const previousRunway = Math.max(19 * rem, Math.min(0.71 * innerHeight, 39 * rem));
      return (
        (outer.getBoundingClientRect().height - stage.getBoundingClientRect().height) /
        previousRunway
      );
    });
    expect(ratio).toBeGreaterThanOrEqual(min);
    expect(ratio).toBeLessThanOrEqual(max);
  }
});

test("role and name stay in sequence at 390px without motion or JavaScript", async ({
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
  const sequence = page.getByTestId("hero-sequence");
  const name = stage.getByRole("heading", { name: "Luiz Castilho", exact: true });
  const box = await name.boundingBox();
  if (!box) throw new Error("Missing opening name");
  expect(Math.abs(box.x + box.width / 2 - 195)).toBeLessThan(3);
  await expect(sequence).not.toHaveAttribute("data-enhanced", "");
  await expect(page.getByTestId("hero-narrative")).not.toBeInViewport();
  await stage.getByRole("link", { name: "A little about my work" }).click();
  await expect(page).toHaveURL(/#intro$/);
  const role = page.getByRole("heading", { name: "Senior Full Stack & AI Engineer", exact: true });
  await expect(role).toBeVisible();
  expect(await role.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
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
