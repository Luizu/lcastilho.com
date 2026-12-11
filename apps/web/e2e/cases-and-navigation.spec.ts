import { expect, test } from "@playwright/test";

test("renders Home v5 with Case 01 visible on first desktop screen, navigates Cases 01 & 02, preserves translated slug on EN <-> PT-BR switch, renders About, and serves ATS PDFs", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  // Case 01 title, summary, and metrics appear on first desktop viewport (y < 800)
  const case01Heading = page.locator("main").getByRole("link", {
    name: "Omnichannel Logistics & Unified Commerce",
    exact: true,
  });
  await expect(case01Heading).toBeVisible();
  const case01Box = await case01Heading.boundingBox();
  expect(case01Box).not.toBeNull();
  if (case01Box) {
    expect(case01Box.y).toBeLessThan(800);
  }
  await expect(page.getByText("349,000").first()).toBeVisible();
  await expect(page.getByText("155 → 39ms").first()).toBeVisible();

  // Navigate to Case 01 and switch EN <-> PT-BR preserving exact translated case slug
  await case01Heading.click();
  await expect(page).toHaveURL(/\/en\/cases\/omnichannel-logistics-unified-commerce$/);
  await expect(page.locator("h1")).toContainText("Omnichannel Logistics & Unified Commerce");

  await page.getByTestId("locale-switcher").click();
  await expect(page).toHaveURL(/\/pt-br\/cases\/logistica-omnicanal-comercio-unificado$/);
  await expect(page.locator("h1")).toContainText("Logística Omnicanal e Comércio Unificado");

  await page.getByTestId("locale-switcher").click();
  await expect(page).toHaveURL(/\/en\/cases\/omnichannel-logistics-unified-commerce$/);

  // Inline cross-locale link persists lc_locale and navigates cleanly without blank-rendering
  await page.getByRole("link", { name: "Ler este case em Português →" }).click();
  await expect(page).toHaveURL(/\/pt-br\/cases\/logistica-omnicanal-comercio-unificado$/);
  await expect(page.locator("h1")).toContainText("Logística Omnicanal e Comércio Unificado");
  await page.goto("/");
  await expect(page).toHaveURL(/\/pt-br$/);

  // Reset back to EN
  await page.getByTestId("locale-switcher").click();
  await expect(page).toHaveURL(/\/en$/);

  // Navigate to Case 02 from /en/cases
  await page.goto("/en/cases");
  await page
    .locator("main")
    .getByRole("link", { name: "Checkout, Multi-Provider Payments & POS Latency", exact: true })
    .click();
  await expect(page).toHaveURL(/\/en\/cases\/checkout-payments-pos-concurrency$/);
  await expect(page.getByText("155 → 39ms").first()).toBeVisible();

  // Verify About page timeline & education
  await page.goto("/en/about");
  await expect(page.getByText("Stefanini LATAM").first()).toBeVisible();
  await expect(page.getByText("Pecege").first()).toBeVisible();
  await expect(page.getByText("FunderPro").first()).toBeVisible();
  await expect(page.getByText("PRTE Tecnologia").first()).toBeVisible();
  await expect(page.getByText("Tastefy").first()).toBeVisible();
  await expect(page.getByText("UniCesumar").first()).toBeVisible();

  // Verify HTTP 200 on both public ATS PDFs
  const cvEn = await request.get("/resume/Luiz_Castilho_Resume_EN.pdf");
  expect(cvEn.status()).toBe(200);
  const cvPt = await request.get("/resume/Luiz_Castilho_CV_PTBR.pdf");
  expect(cvPt.status()).toBe(200);
});
