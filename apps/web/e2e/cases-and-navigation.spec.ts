import { expect, test } from "@playwright/test";

test("renders Editorial Horizon Hero & KPIs above fold, filters Cases by domain, navigates Cases 01 & 02 with bilingual slug parity, renders About git-log, and serves ATS PDFs", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  // Personal Hero + 4-KPI proof band visible above the fold on desktop (y < 800)
  const kpiBand = page.getByTestId("hero-kpi-band");
  await expect(kpiBand).toBeVisible();
  const kpiBox = await kpiBand.boundingBox();
  expect(kpiBox).not.toBeNull();
  if (kpiBox) {
    expect(kpiBox.y).toBeLessThan(800);
  }
  await expect(kpiBand).toContainText("349k+");
  await expect(kpiBand).toContainText("155 → 39ms");

  // Interactive domain filter bar filters cases cleanly
  const domainFilters = page.getByTestId("case-domain-filters");
  await domainFilters.getByRole("button", { name: "Payments & POS" }).click();
  await expect(
    page
      .locator("main")
      .getByRole("link", { name: "Checkout, Multi-Provider Payments & POS Latency", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator("main")
      .getByRole("link", { name: "Omnichannel Logistics & Unified Commerce", exact: true }),
  ).toHaveCount(0);

  await domainFilters.getByRole("button", { name: /^All/ }).click();
  const case01Heading = page.locator("main").getByRole("link", {
    name: "Omnichannel Logistics & Unified Commerce",
    exact: true,
  });
  await expect(case01Heading).toBeVisible();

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

  // Verify About page git-log timeline & education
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
