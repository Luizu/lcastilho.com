import { strict as assert } from "node:assert";
import { test } from "vitest";
import { isAllowedAccount, isDemoRequest, isTrustedMutation } from "./policy.ts";

test("protects identity, localhost demo and mutation origin", async () => {
  assert.equal(isAllowedAccount("github", "1234", "1234"), true);
  assert.equal(isAllowedAccount("github", "luizu", "luizu"), false);
  assert.equal(isAllowedAccount("github", "1234", undefined), false);
  assert.equal(isAllowedAccount("other", "1234", "1234"), false);
  assert.equal(isDemoRequest("production", "1", "127.0.0.1:3201"), false);
  assert.equal(isDemoRequest("development", "1", "portfolio.com"), false);
  assert.equal(isDemoRequest("development", "1", "127.0.0.1:3201"), true);
  assert.equal(isTrustedMutation("https://wrong.example", "https://admin.example"), false);
  assert.equal(isTrustedMutation("https://admin.example.invalid", "https://admin.example"), false);
  assert.equal(isTrustedMutation("https://admin.example", "https://admin.example"), true);
  assert.equal(isTrustedMutation(null, "https://admin.example"), false);
});
