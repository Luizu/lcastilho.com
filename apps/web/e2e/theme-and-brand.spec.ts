import { expect, test } from "@playwright/test";

test("redirects root to /en, renders Obsidian Dark default, toggles & persists Mineral Paper Light with auto-polarity PNG logo and zero SVGs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("h1")).toContainText("Luiz Castilho");
  await expect(page.getByText("Senior Full Stack & AI Engineer").first()).toBeVisible();
  await expect(page.getByTestId("hero-resume-cta")).toBeVisible();

  // Site defaults to Obsidian Dark (#0E1013 = rgb(14, 16, 19)) per personal-brand Rev 1.0
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(darkBg).toBe("rgb(14, 16, 19)");

  const brandLink = page.getByTestId("brand-home-link");
  const visibleDarkLogo = brandLink.locator("img:visible");
  await expect(brandLink.locator("svg")).toHaveCount(0);
  await expect(visibleDarkLogo).toHaveCount(1);
  await expect(visibleDarkLogo).toHaveAttribute("src", "/brand/logo-white-tight.png");
  expect(await visibleDarkLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(
    0,
  );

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

  // Toggle to Mineral Paper Light mode (#F4F3EF = rgb(244, 243, 239)) & verify auto logo swap
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).toBe("rgb(244, 243, 239)");

  const visibleLightLogo = brandLink.locator("img:visible");
  await expect(visibleLightLogo).toHaveCount(1);
  await expect(visibleLightLogo).toHaveAttribute("src", "/brand/logo-black-tight.png");

  // Persists across reload via lc_theme
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const persistedLightBg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(persistedLightBg).toBe("rgb(244, 243, 239)");

  // Toggle back to Obsidian Dark default
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
});

test("switches locale between /en and /pt-br with localized copy, html lang, and cookie persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Senior Full Stack & AI Engineer").first()).toBeVisible();
  const switcher = page.getByTestId("locale-switcher");
  await expect(switcher).toHaveText("EN / PT");

  // Switch to PT-BR
  await switcher.click();
  await expect(page).toHaveURL(/\/pt-br$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("Engenheiro Full Stack Sênior & IA").first()).toBeVisible();
  await expect(switcher).toHaveText("PT / EN");

  // Verify cookie & pre-hydration html lang persist on reload and root navigation
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.goto("/");
  await expect(page).toHaveURL(/\/pt-br$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("Engenheiro Full Stack Sênior & IA").first()).toBeVisible();

  // Switch back to EN
  await switcher.click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Senior Full Stack & AI Engineer").first()).toBeVisible();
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
