import { expect, test } from "@playwright/test";

test("redirects root to /en, renders obsidian dark default, persists light paper theme, and shows one PNG logo per viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("h1")).toContainText("Senior Full Stack, AI & Systems Architecture");

  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(darkBg).toBe("rgb(14, 16, 19)");

  const brandLink = page.getByTestId("brand-home-link");
  const visibleLogo = brandLink.locator("img:visible");
  await expect(brandLink.locator("svg")).toHaveCount(0);
  await expect(visibleLogo).toHaveCount(1);
  await expect(visibleLogo).toHaveAttribute("src", "/brand/logo-accent-dark.png");
  expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

  // Verify compact mobile lockup in dark mode
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(visibleLogo).toHaveCount(1);
  await expect(visibleLogo).toHaveAttribute("src", "/brand/logo-small-dark.png");
  expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

  // Restore desktop viewport and toggle to light mode
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).toBe("rgb(244, 243, 239)");
  await expect(visibleLogo).toHaveCount(1);
  await expect(visibleLogo).toHaveAttribute("src", "/brand/logo-accent-light.png");
  expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

  // Verify compact mobile lockup in light mode
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(visibleLogo).toHaveCount(1);
  await expect(visibleLogo).toHaveAttribute("src", "/brand/logo-small-light.png");
  expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(visibleLogo).toHaveCount(1);
  await expect(visibleLogo).toHaveAttribute("src", "/brand/logo-small-light.png");
  expect(await visibleLogo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
});

test("switches locale between /en and /pt-br with localized copy, html lang, and cookie persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toContainText("Senior Full Stack, AI & Systems Architecture");
  const switcher = page.getByTestId("locale-switcher");
  await expect(switcher).toHaveText("EN / PT");

  // Switch to PT-BR
  await switcher.click();
  await expect(page).toHaveURL(/\/pt-br$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("h1")).toContainText("Senior Full Stack, IA & Arquitetura de Sistemas");
  await expect(switcher).toHaveText("PT / EN");

  // Verify cookie & pre-hydration html lang persist on direct /pt-br and root navigation
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.goto("/");
  await expect(page).toHaveURL(/\/pt-br$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("h1")).toContainText("Senior Full Stack, IA & Arquitetura de Sistemas");

  // Switch back to EN
  await switcher.click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toContainText("Senior Full Stack, AI & Systems Architecture");
  await expect(switcher).toHaveText("EN / PT");
});
