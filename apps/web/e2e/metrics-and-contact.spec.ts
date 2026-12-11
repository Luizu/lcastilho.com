import { expect, test } from "@playwright/test";

test("tracks case views, increments Solid Architecture reaction, and persists across reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en/cases/omnichannel-logistics-unified-commerce", {
    waitUntil: "networkidle",
  });

  const engagementBar = page.getByTestId("engagement-bar");
  await expect(engagementBar).toBeVisible();

  const viewsEl = page.getByTestId("engagement-views");
  await expect(viewsEl).toContainText(/[1-9]\d*\s+views?/);

  const solidArchBtn = page.getByTestId("reaction-solid_arch");
  const solidArchCount = page.getByTestId("reaction-count-solid_arch");
  await expect(solidArchBtn).toContainText("Solid Architecture");

  const beforeText = (await solidArchCount.textContent())?.trim() ?? "0";
  const beforeCount = Number.parseInt(beforeText, 10) || 0;

  await solidArchBtn.click();
  await expect(solidArchCount).toHaveText(String(beforeCount + 1));

  // Reload and verify the incremented count persists in platform metrics store
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("engagement-bar")).toBeVisible();
  await expect(page.getByTestId("reaction-count-solid_arch")).toHaveText(String(beforeCount + 1));
});

test("validates invalid contact form input, submits recruiter message, and has zero mobile overflow", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en/contact", { waitUntil: "networkidle" });

  await expect(page.locator("h1")).toContainText("Start a Conversation");
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/en\/contact$/,
  );

  // Invalid submission shows inline validation feedback and mailto fallback
  await page.getByTestId("contact-submit").click();
  const errorBanner = page.getByTestId("contact-error");
  await expect(errorBanner).toBeVisible();
  await expect(errorBanner.locator('a[href="mailto:contato@lcastilho.com"]')).toBeVisible();

  // Fill valid recruiter inquiry and submit
  await page.getByLabel(/Name/i).fill("Ana Recruiter");
  await page.getByLabel(/Work Email/i).fill("ana@startup.io");
  await page.getByLabel(/Company/i).fill("Acme AI");
  await page.getByLabel(/Role or Context/i).fill("Staff Full Stack Engineer");
  await page
    .getByLabel(/Message/i)
    .fill("We are hiring a Staff Full Stack & AI Engineer and would love to chat.");

  await page.getByTestId("contact-submit").click();
  await expect(page.getByTestId("contact-success")).toBeVisible();

  // Verify sitemap exposes /en/contact and /pt-br/contact
  const sitemapRes = await request.get("/sitemap.xml");
  expect(sitemapRes.status()).toBe(200);
  const sitemapXml = await sitemapRes.text();
  expect(sitemapXml).toMatch(/<loc>[^<]*\/en\/contact<\/loc>/);
  expect(sitemapXml).toMatch(/<loc>[^<]*\/pt-br\/contact<\/loc>/);

  // Verify mobile 375x812 & 390x844 zero horizontal overflow on /en/contact and Contact in mobile nav
  for (const viewport of [
    { width: 375, height: 812 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/en/contact", { waitUntil: "networkidle" });

    const hasNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(hasNoOverflow).toBe(true);

    await page.getByTestId("mobile-nav-toggle").click();
    await expect(
      page.getByTestId("mobile-nav-panel").getByRole("link", { name: "Contact", exact: true }),
    ).toBeVisible();
  }
});
