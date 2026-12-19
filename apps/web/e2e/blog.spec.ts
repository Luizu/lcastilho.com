import { expect, test } from "@playwright/test";

test("renders Recent Posts on Home, navigates to /en/blog, filters by tag, opens article with ToC & copy button, and preserves translated slug on EN <-> PT-BR switch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  // 1. Recent Posts section visible on /en
  const recentPosts = page.getByTestId("recent-posts-section");
  await expect(recentPosts).toBeVisible();
  await expect(recentPosts).toContainText("04 / RECENT POSTS");
  await expect(
    recentPosts.getByRole("link", {
      name: "Fixing PostgreSQL Race Conditions and Payment Retry Storms",
    }),
  ).toBeVisible();

  // 2. Navigate to /en/blog via header Blog link
  await page.locator("header").getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/blog$/);
  await expect(page.locator("h1")).toContainText("Engineering notes");

  // 3. Filter by PostgreSQL tag
  const tagFilters = page.getByTestId("blog-tag-filters");
  await tagFilters.getByRole("link", { name: "PostgreSQL", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/blog\?tag=PostgreSQL$/);
  await expect(
    page
      .locator("main")
      .getByRole("link", { name: "Fixing PostgreSQL Race Conditions and Payment Retry Storms" }),
  ).toBeVisible();
  await expect(
    page
      .locator("main")
      .getByRole("link", { name: "How I Structured This Portfolio in Vertical PRs" }),
  ).toHaveCount(0);

  // 4. Open article and verify ToC + Shiki copy-code-button
  await page
    .locator("main")
    .getByRole("link", { name: "Fixing PostgreSQL Race Conditions and Payment Retry Storms" })
    .click();
  await expect(page).toHaveURL(/\/en\/blog\/fixing-postgres-race-conditions-and-retry-storms$/);
  await expect(page.locator("h1")).toContainText(
    "Fixing PostgreSQL Race Conditions and Payment Retry Storms",
  );
  await expect(page.getByTestId("table-of-contents")).toBeVisible();
  await expect(page.getByTestId("author-conversion-strip")).toBeVisible();
  const copyButton = page.getByTestId("copy-code-button").first();
  await expect(copyButton).toBeVisible();
  await expect(copyButton).toContainText("Copy");

  // 5. Switch to PT-BR preserving exact translated article slug & localized copy button
  await page.getByTestId("locale-switcher").click();
  await expect(page).toHaveURL(
    /\/pt-br\/blog\/resolvendo-race-conditions-postgres-e-retry-storms$/,
  );
  await expect(page.locator("h1")).toContainText(
    "Resolvendo Race Conditions no PostgreSQL e Retry Storms em Pagamentos",
  );
  await expect(page.getByTestId("copy-code-button").first()).toContainText("Copiar");

  // Switch back to EN via inline cross-locale link
  await page.getByRole("link", { name: "Read this article in English →" }).click();
  await expect(page).toHaveURL(/\/en\/blog\/fixing-postgres-race-conditions-and-retry-storms$/);
});

test("renders /en/blog and article detail without horizontal overflow on mobile (390x844 and 375x812) and navigates via mobile menu", async ({
  page,
}) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(viewport);

    for (const url of [
      "/en/blog",
      "/en/blog/fixing-postgres-race-conditions-and-retry-storms",
      "/pt-br/blog",
    ]) {
      await page.goto(url);
      const hasNoOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
      expect(hasNoOverflow).toBe(true);
    }
  }

  // Verify mobile menu navigation to Blog & Cases visibility at 375x812 with zero horizontal overflow
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/en");
  await page.getByTestId("mobile-nav-toggle").click();
  const mobilePanel = page.getByTestId("mobile-nav-panel");
  await expect(mobilePanel).toBeVisible();
  await expect(mobilePanel.getByRole("link", { name: "Cases", exact: true })).toBeVisible();
  const blogLink = mobilePanel.getByRole("link", { name: "Blog", exact: true });
  await expect(blogLink).toBeVisible();

  const noOverflowOpen = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(noOverflowOpen).toBe(true);

  await blogLink.click();
  await expect(page).toHaveURL(/\/en\/blog$/);
  await expect(page.getByTestId("mobile-nav-panel")).toHaveCount(0);
});

test("journal artwork follows the story from index to article", async ({ page }) => {
  for (const locale of ["en", "pt-br"]) {
    await page.goto(`/${locale}/blog`);
    const lead = page.getByTestId("journal-lead");
    await expect(lead.getByTestId("journal-artwork")).toBeVisible();
    await expect(page.getByTestId("journal-entry")).toHaveCount(1);
    const variant = await lead.getByTestId("journal-artwork").getAttribute("data-variant");
    await lead.getByRole("heading").getByRole("link").click();
    await expect(page.getByTestId("article-cover").getByTestId("journal-artwork")).toHaveAttribute(
      "data-variant",
      variant ?? "",
    );
  }
});

test("the two technical covers use distinct animated subject matter", async ({ page }) => {
  await page.goto("/pt-br/blog");
  const art = page.getByTestId("journal-artwork");
  await expect(art).toHaveCount(2);
  await expect(art.first().locator('[data-cover-motion="seal"]')).toHaveCSS(
    "animation-name",
    /seal/,
  );
  await expect(art.last().locator('[data-cover-motion="layer-top"]')).toHaveCSS(
    "animation-name",
    /lift-top/,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(art.first().locator('[data-cover-motion="seal"]')).toHaveCSS(
    "animation-name",
    "none",
  );
});
