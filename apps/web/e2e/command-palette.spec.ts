import { expect, test } from "@playwright/test";

test("opens Command Palette via Control+K, searches OpenSearch, and navigates to AI Discovery case", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en", { waitUntil: "networkidle" });

  await page.keyboard.press("Control+KeyK");

  const dialog = page.getByRole("dialog", { name: "Command Palette" });
  await expect(dialog).toBeVisible();

  const input = dialog.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill("OpenSearch");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/en\/cases\/ai-discovery-search$/);
  await expect(dialog).toBeHidden();
});

test("filters quick actions, toggles theme cleanly with ThemeToggle synced, supports ArrowDown/ArrowUp + Tab trap, and restores focus on Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  const trigger = page.getByTestId("command-palette-trigger");
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveText("⌘K");
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Command Palette" });
  await expect(dialog).toBeVisible();

  const input = dialog.getByRole("combobox");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(input).toBeFocused();

  const options = dialog.getByRole("option");
  await expect(options.nth(0)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowUp");
  await expect(options.nth(0)).toHaveAttribute("aria-selected", "true");

  // Verify Tab focus trap cycles between combobox input and Close button
  const closeButton = dialog.getByRole("button", { name: "Close command palette" });
  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(input).toBeFocused();

  await input.fill("Toggle Dark");
  await expect(dialog.getByRole("option", { name: /Toggle Dark \/ Light Theme/i })).toBeVisible();
  await page.keyboard.press("Enter");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
    "aria-label",
    "Switch to light theme",
  );
  await expect(trigger).toBeFocused();

  // Reopen via keyboard and restore focus to trigger on Escape
  await page.keyboard.press("Control+KeyK");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("toggles locale from Command Palette on a case detail page while preserving translated slug", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en/cases/ai-discovery-search", { waitUntil: "networkidle" });

  await page.keyboard.press("Control+KeyK");
  const dialog = page.getByRole("dialog", { name: "Command Palette" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("combobox").fill("PT-BR");
  const switchLocaleOption = dialog.getByRole("option", { name: /Switch Language to PT-BR/i });
  await expect(switchLocaleOption).toBeVisible();
  await switchLocaleOption.click();

  await expect(page).toHaveURL(/\/pt-br\/cases\/busca-descoberta-ia$/);
});

test("renders mobile header with search trigger and zero horizontal overflow on 375x812 and 390x844 in EN and PT-BR", async ({
  page,
}) => {
  const viewports = [
    { width: 375, height: 812 },
    { width: 390, height: 844 },
  ];

  for (const locale of ["en", "pt-br"] as const) {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(`/${locale}`);

      const hasNoOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
      expect(hasNoOverflow).toBe(true);

      const trigger = page.getByTestId("command-palette-trigger");
      await expect(trigger).toBeVisible();
    }
  }
});
