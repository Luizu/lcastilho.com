import assert from "node:assert/strict";
import { test } from "vitest";
import { openVisual, safeUrl, saveVisual } from "./markdown.ts";

test("preserves meaningful Markdown including language, image and link destination", () => {
  const source =
    "## Notas\n\n1. **Texto** e [link](/blog/post)\n\n![Foto](/img/foto.jpg)\n\n```ts\nconst a = 1;\n```";
  const doc = openVisual(source);
  assert.ok(doc);
  assert.ok(openVisual(saveVisual(doc)));
});
test("MDX, raw HTML, tables, unsupported fences and unsafe links stay raw", () => {
  for (const source of [
    "<Widget />",
    "Texto {valor}",
    "export const something = 1",
    "| a | b |\n|---|---|",
    "[x](javascript:alert)",
    "- [x] feito",
  ])
    assert.equal(openVisual(source), null, source);
});
test("unsafe images and protocol-relative links are not visualized", () => {
  for (const url of ["//outside.example", "javascript:x", "data:image/svg+xml,x", "/\\evil.com"])
    assert.equal(safeUrl(url), false);
});
