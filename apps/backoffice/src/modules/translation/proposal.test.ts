import assert from "node:assert/strict";
import { test } from "vitest";
import { translateBody } from "./proposal.ts";

test("only prose leaves the server, code literals/URLs are preserved byte for byte", async () => {
  const source =
    "## Hello\n\n**World** [here](https://private.example/secret) `token`\n\n```js\nsecret();\n```";
  const result = await translateBody(source, async (parts) => {
    assert.deepEqual(parts, ["Hello", "World", "here"]);
    return ["Oi", "Mundo", "aqui"];
  });
  assert.equal(
    result,
    source.replace("Hello", "Oi").replace("World", "Mundo").replace("here", "aqui"),
  );
});
test("rejects structural injection and unsupported MDX", async () => {
  await assert.rejects(translateBody("Hello", async () => ["\n# injected"]));
  await assert.rejects(translateBody("<Widget />", async () => []));
});
