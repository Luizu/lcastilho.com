import { slugifyHeading } from "@portfolio/content";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CodeBlock } from "./code-block";
import { extractCodeLanguage, extractText } from "./mdx-renderer";

describe("MDX heading extraction and Shiki CodeBlock", () => {
  it("extracts text recursively from nested ReactNode children including inline code", () => {
    const headingNode = [
      "Using ",
      createElement("code", { key: "code" }, "FOR UPDATE"),
      " Locks ",
      42,
    ];
    const extracted = extractText(headingNode);
    expect(extracted).toBe("Using FOR UPDATE Locks 42");
    expect(
      slugifyHeading(
        extractText(["Using ", createElement("code", { key: "code" }, "FOR UPDATE"), " Locks"]),
      ),
    ).toBe("using-for-update-locks");
  });

  it("extracts fenced language className via regex with text fallback", () => {
    expect(extractCodeLanguage("language-typescript")).toBe("typescript");
    expect(extractCodeLanguage("hljs language-sql extra-class")).toBe("sql");
    expect(extractCodeLanguage(undefined)).toBe("text");
    expect(extractCodeLanguage("no-lang-prefix")).toBe("text");
  });

  it("falls back gracefully to plain text when Shiki receives an unknown language", async () => {
    const element = await CodeBlock({
      code: "SELECT * FROM orders FOR UPDATE;",
      lang: "nonexistent-custom-lang",
    });
    const markup = renderToStaticMarkup(element);
    expect(markup).toContain("nonexistent-custom-lang");
    expect(markup).toContain("SELECT * FROM orders FOR UPDATE;");
    expect(markup).toContain("shiki");
  });
});
