import { expect, test } from "@playwright/test";

test("redirects root to /en, renders Mineral Paper editorial body default, toggles & persists Full Obsidian Dark mode, and shows tight-cropped PNG logo with zero SVGs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("h1")).toContainText("LUIZ CASTILHO");
  await expect(page.getByText("Senior Full Stack & AI Engineer")).toBeVisible();

  // Editorial body defaults to Mineral Paper (#F4F3EF = rgb(244, 243, 239))
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).toBe("rgb(244, 243, 239)");

  // Header is solid Obsidian (#0E1013 = rgb(14, 16, 19)) with tight-cropped transparent PNG logo
  const headerBg = await page
    .locator("header")
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(headerBg).toBe("rgb(14, 16, 19)");

  const brandLink = page.getByTestId("brand-home-link");
  const visibleLogo = brandLink.locator("img:visible");
  await expect(brandLink.locator("svg")).toHaveCount(0);
  await expect(visibleLogo).toHaveCount(1);
  await expect(visibleLogo).toHaveAttribute("src", "/brand/logo-white-tight.png");
  expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

  // Desktop nav is visible and mobile hamburger trigger is hidden at 1280x800
  await expect(page.getByTestId("mobile-nav-toggle")).toBeHidden();
  await expect(
    page.locator("header").getByRole("link", { name: "Cases", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator("header").getByRole("link", { name: "Blog", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator("header").getByRole("link", { name: "About", exact: true }),
  ).toBeVisible();

  // Toggle to Full Obsidian Dark mode (#0E1013 = rgb(14, 16, 19))
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(darkBg).toBe("rgb(14, 16, 19)");

  // Persists across reload via lc_theme
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const persistedDarkBg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(persistedDarkBg).toBe("rgb(14, 16, 19)");

  // Toggle back to Mineral Paper light default
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
});

test("switches locale between /en and /pt-br with localized copy, html lang, and cookie persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Senior Full Stack & AI Engineer")).toBeVisible();
  const switcher = page.getByTestId("locale-switcher");
  await expect(switcher).toHaveText("EN / PT");

  // Switch to PT-BR
  await switcher.click();
  await expect(page).toHaveURL(/\/pt-br$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("Engenheiro Full Stack Sênior & IA")).toBeVisible();
  await expect(switcher).toHaveText("PT / EN");

  // Verify cookie & pre-hydration html lang persist on reload and root navigation
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.goto("/");
  await expect(page).toHaveURL(/\/pt-br$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("Engenheiro Full Stack Sênior & IA")).toBeVisible();

  // Switch back to EN
  await switcher.click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Senior Full Stack & AI Engineer")).toBeVisible();
  await expect(switcher).toHaveText("EN / PT");
});

test("renders mobile viewport (390x844 and 375x812) without horizontal overflow, with visible PNG logo, and functional mobile menu", async ({
  page,
}) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/en");

    const hasNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(hasNoOverflow).toBe(true);

    const visibleLogo = page.getByTestId("brand-home-link").locator("img:visible");
    await expect(visibleLogo).toHaveCount(1);
    expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(
      0,
    );

    const menuToggle = page.getByTestId("mobile-nav-toggle");
    await expect(menuToggle).toBeVisible();
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByTestId("mobile-nav-panel")).toHaveCount(0);

    if (viewport.width === 375) {
      await menuToggle.click();
      await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
      const panel = page.getByTestId("mobile-nav-panel");
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("link", { name: "Cases", exact: true })).toBeVisible();
      await expect(panel.getByRole("link", { name: "Blog", exact: true })).toBeVisible();
      await expect(panel.getByRole("link", { name: "About", exact: true })).toBeVisible();

      const hasNoOverflowWithMenuOpen = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
      expect(hasNoOverflowWithMenuOpen).toBe(true);

      await page.keyboard.press("Escape");
      await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.getByTestId("mobile-nav-panel")).toHaveCount(0);
    }
  }
});
