import { describe, expect, it } from "vitest";
import { getAppHealth } from "@/lib/health";

describe("getAppHealth", () => {
  it("returns ok status and canonical app identifier", () => {
    expect(getAppHealth()).toEqual({
      status: "ok",
      app: "luiz-castilho-portfolio",
    });
  });
});
