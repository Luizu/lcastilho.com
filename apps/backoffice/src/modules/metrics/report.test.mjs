import assert from "node:assert/strict";
import test from "node:test";
import { section } from "./report.ts";

const until = new Date("2026-12-19T12:00:00Z");
test("complete empty response means measured zero", async () => {
  const result = await section(7, until, "2026-11-01T00:00:00Z", async () => ({
    rows: [],
    limited: false,
  }));
  assert.equal(result.state, "ready");
  assert.deepEqual(result.rows, []);
});
test("unknown and failed sources never mean zero", async () => {
  for (const start of [undefined, "invalid", "2026-12-20T00:00:00Z", "2026-11-01T00:00:00Z"]) {
    assert.equal(
      (
        await section(7, until, start, async () => {
          throw Error();
        })
      ).state,
      "unavailable",
    );
  }
});
test("coverage starts inside requested range or provider truncates", async () => {
  for (const [start, limited] of [
    ["2026-12-18T00:00:00Z", false],
    ["2026-11-01T00:00:00Z", true],
  ]) {
    assert.equal(
      (await section(30, until, start, async () => ({ rows: [], limited }))).state,
      "partial",
    );
  }
});
