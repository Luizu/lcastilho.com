import { afterEach, describe, expect, it } from "vitest";
import { getSiteUrl } from "./site-url";

describe("getSiteUrl", () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }
  });

  it("falls back to http://localhost:3000 when NEXT_PUBLIC_SITE_URL is unset", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  it("returns configured NEXT_PUBLIC_SITE_URL without trailing slashes", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://lcastilho.com///";
    expect(getSiteUrl()).toBe("https://lcastilho.com");
  });

  it("falls back to localhost when NEXT_PUBLIC_SITE_URL has an invalid protocol", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "ftp://lcastilho.com";
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  it("falls back to localhost when NEXT_PUBLIC_SITE_URL is malformed", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://invalid host";
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});
