import { expect, test } from "@playwright/test";

test("serves dynamic 1200x630 OG PNG (dark & light), bilingual RSS feeds, sitemap, and robots", async ({
  request,
}) => {
  const ogDark = await request.get("/en/og?title=Omnichannel+Logistics&eyebrow=CASE+01");
  expect(ogDark.status()).toBe(200);
  expect(ogDark.headers()["content-type"]).toContain("image/png");
  const darkBytes = await ogDark.body();
  expect(darkBytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);

  const ogLight = await request.get("/pt-br/og?theme=light&title=Arquitetura+de+Sistemas");
  expect(ogLight.status()).toBe(200);
  expect(ogLight.headers()["content-type"]).toContain("image/png");
  const lightBytes = await ogLight.body();
  expect(lightBytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);

  const rssEn = await request.get("/en/rss.xml");
  expect(rssEn.status()).toBe(200);
  expect(rssEn.headers()["content-type"]).toContain("application/rss+xml");
  const rssEnXml = await rssEn.text();
  expect(rssEnXml).toContain('<rss version="2.0"');
  expect(rssEnXml).toContain("<language>en</language>");

  const rssPt = await request.get("/pt-br/rss.xml");
  expect(rssPt.status()).toBe(200);
  expect(rssPt.headers()["content-type"]).toContain("application/rss+xml");
  const rssPtXml = await rssPt.text();
  expect(rssPtXml).toContain("<language>pt-br</language>");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const sitemapXml = await sitemap.text();
  expect(sitemapXml).toContain("/en/cases/");
  expect(sitemapXml).toContain("/pt-br/cases/");
  expect(sitemapXml).toMatch(/<loc>[^<]*\/pt-br\/cases<\/loc>/);
  expect(sitemapXml).toMatch(/<loc>[^<]*\/pt-br\/blog<\/loc>/);
  expect(sitemapXml).toContain("/en/blog/");

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("sitemap.xml");
});

test("exposes RSS alternate link, footer & blog RSS links, OG meta tags, and JSON-LD", async ({
  page,
}) => {
  await page.goto("/en/cases");
  const casesCanonical = page.locator('head link[rel="canonical"]');
  await expect(casesCanonical).toHaveAttribute("href", /\/en\/cases$/);

  await page.goto("/pt-br/blog");
  const ptBlogCanonical = page.locator('head link[rel="canonical"]');
  await expect(ptBlogCanonical).toHaveAttribute("href", /\/pt-br\/blog$/);

  await page.goto("/en/blog");

  const rssAlternate = page.locator('head link[rel="alternate"][type="application/rss+xml"]');
  await expect(rssAlternate).toHaveAttribute("href", /\/en\/rss\.xml$/);

  const blogRssLink = page.locator('main a[href="/en/rss.xml"]');
  await expect(blogRssLink).toContainText("RSS");

  const footerRssLink = page.locator('footer a[href="/en/rss.xml"]');
  await expect(footerRssLink).toContainText("RSS");

  const firstArticleHref = await page.locator("main article h2 a").first().getAttribute("href");
  expect(firstArticleHref).toBeTruthy();

  await page.goto(firstArticleHref ?? "/en/blog");

  const detailRssAlternate = page.locator('head link[rel="alternate"][type="application/rss+xml"]');
  await expect(detailRssAlternate).toHaveAttribute("href", /\/en\/rss\.xml$/);

  const ogImage = page.locator('head meta[property="og:image"]');
  await expect(ogImage).toHaveAttribute("content", /\/en\/og\?/);
  expect(await ogImage.getAttribute("content")).not.toContain("card=portfolio-cover");

  const jsonLdScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(jsonLdScripts.length).toBeGreaterThanOrEqual(2);

  const parsed = jsonLdScripts.map((text) => JSON.parse(text) as { "@type"?: string });
  expect(parsed.some((item) => item["@type"] === "Person")).toBe(true);
  expect(parsed.some((item) => item["@type"] === "TechArticle")).toBe(true);
});

test("the root share and the Portuguese home advertise the branded portfolio card", async ({
  request,
}) => {
  const cards: Buffer[] = [];
  for (const [url, locale] of [
    ["/", "en"],
    ["/pt-br", "pt-br"],
  ] as const) {
    const home = await request.get(url, { headers: { "User-Agent": "Discordbot/2.0" } });
    expect(home.ok()).toBe(true);
    const html = await home.text();
    for (const property of ["og:image", "twitter:image"]) {
      expect(html).toContain(
        `<meta ${property === "og:image" ? "property" : "name"}="${property}" content="`,
      );
    }
    expect(html).toMatch(
      new RegExp(`<meta property="og:image" content="[^"]+/${locale}/og\\?card=portfolio-cover"`),
    );
    expect(html).toMatch(
      new RegExp(`<meta name="twitter:image" content="[^"]+/${locale}/og\\?card=portfolio-cover"`),
    );

    const image = await request.get(`/${locale}/og?card=portfolio-cover`);
    expect(image.ok()).toBe(true);
    expect(image.headers()["content-type"]).toContain("image/png");
    const bytes = await image.body();
    expect(bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    cards.push(bytes);
  }

  expect(cards[0]?.equals(cards[1] ?? Buffer.alloc(0))).toBe(false);
  const casePage = await request.get("/en/cases/omnichannel-logistics-unified-commerce");
  expect(casePage.ok()).toBe(true);
  expect(await casePage.text()).toMatch(/<meta property="og:image" content="[^"]+\/en\/og\?title=/);
});
