import { expect, test } from "@playwright/test";

test("opens AI Career Assistant via Command Palette, streams grounded reply with clickable citation, and navigates to case study", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en", { waitUntil: "networkidle" });

  await page.keyboard.press("Control+KeyK");
  const palette = page.getByRole("dialog", { name: "Command Palette" });
  await expect(palette).toBeVisible();

  await palette.getByRole("combobox").fill("Ask AI");
  const assistantAction = palette.getByRole("option", { name: /Ask AI Assistant/i });
  await expect(assistantAction).toBeVisible();
  await assistantAction.click();

  await expect(palette).toBeHidden();

  const dialog = page.getByRole("dialog", { name: /AI Career Assistant/i });
  await expect(dialog).toBeVisible();

  const input = dialog.getByRole("textbox");
  await expect(input).toBeFocused();
  await input.fill("How did Luiz cut CI time by 66%?");
  await dialog.getByRole("button", { name: /Send/i }).click();

  const firstCitation = dialog.getByRole("link").first();
  await expect(firstCitation).toBeVisible();
  const href = await firstCitation.getAttribute("href");
  expect(href).toMatch(/^\/en\/(cases|blog|about)/);

  await firstCitation.click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/en\/(cases|blog|about)/);
});

test("runs instant local Engineering Console commands (whoami, cases, clear) from the header console without consuming LLM quota", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en", { waitUntil: "networkidle" });

  await page.getByTestId("header-console-trigger").click();
  const dialog = page.getByRole("dialog", { name: /AI Career Assistant/i });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "whoami", exact: true }).click();
  await expect(dialog).toContainText("Stefanini LATAM");

  await dialog.getByRole("button", { name: "cases", exact: true }).click();
  await expect(
    dialog.getByRole("link", { name: /Omnichannel Logistics & Unified Commerce/i }),
  ).toBeVisible();

  await dialog.getByRole("button", { name: "clear", exact: true }).click();
  await expect(dialog).toContainText("ASK ABOUT PRODUCTION WORK");
});

test("opens AI Career Assistant via /en/about editorial trigger and closes cleanly on Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en/about", { waitUntil: "networkidle" });

  const aboutTrigger = page.locator("main").getByTestId("open-assistant-button");
  await expect(aboutTrigger).toBeVisible();
  await aboutTrigger.click();

  const dialog = page.getByRole("dialog", { name: /AI Career Assistant/i });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(aboutTrigger).toBeFocused();
});
