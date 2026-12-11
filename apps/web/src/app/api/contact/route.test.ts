import { createPlatformServices } from "@portfolio/platform";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  resetPlatformServicesForTest,
  setPlatformServicesForTest,
} from "@/modules/platform/runtime";
import { POST } from "./route";

describe("POST /api/contact", () => {
  beforeEach(() => {
    resetPlatformServicesForTest();
  });

  it("returns 400 with field issues and fallbackEmail on invalid payload", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({ name: "A", email: "bad-email", message: "hi", locale: "en" }),
    });
    const res = await POST(req);
    const body = (await res.json()) as {
      ok: boolean;
      code: string;
      fallbackEmail: string;
      issues: Record<string, string[]>;
    };
    expect(res.status).toBe(400);
    expect(body.ok).toBe(false);
    expect(body.code).toBe("INVALID_INPUT");
    expect(body.fallbackEmail).toBe("contato@lcastilho.com");
    expect(body.issues.name).toBeDefined();
    expect(body.issues.email).toBeDefined();
    expect(body.issues.message).toBeDefined();
  });

  it("silently absorbs honeypot spam with synthetic 200 without sending email or consuming rate limit", async () => {
    const base = createPlatformServices({});
    const sendSpy = vi.fn().mockResolvedValue({ ok: true, messageId: "msg_should_not_send" });
    setPlatformServicesForTest({
      ...base,
      emailSender: { send: sendSpy },
    });

    const spamReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.55" },
      body: JSON.stringify({
        name: "Bot",
        email: "bot@example.com",
        message: "Buy links now please read more",
        locale: "en",
        website: "https://spam.invalid",
      }),
    });
    const spamRes = await POST(spamReq);
    expect(spamRes.status).toBe(200);
    const spamBody = (await spamRes.json()) as { ok: boolean; messageId?: string };
    expect(spamBody.ok).toBe(true);
    expect(spamBody.messageId).toBeUndefined();
    expect(sendSpy).not.toHaveBeenCalled();

    const makeValidReq = () =>
      new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.55" },
        body: JSON.stringify({
          name: "Legit Recruiter",
          email: "legit@company.io",
          message: "We are hiring a Staff Full Stack Engineer.",
          locale: "en",
        }),
      });

    expect((await POST(makeValidReq())).status).toBe(200);
    expect((await POST(makeValidReq())).status).toBe(200);
    expect((await POST(makeValidReq())).status).toBe(200);
    expect(sendSpy).toHaveBeenCalledTimes(3);
  });

  it("sends valid recruiter contact message and enforces rate limit after 3 requests", async () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const makeReq = () =>
      new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.77" },
        body: JSON.stringify({
          name: "Ana Recruiter",
          email: "ana@startup.io",
          company: "Acme AI",
          roleContext: "Staff Full Stack Engineer",
          message: "Would love to discuss a Senior Full Stack role.",
          locale: "en",
        }),
      });

    expect((await POST(makeReq())).status).toBe(200);
    expect((await POST(makeReq())).status).toBe(200);
    expect((await POST(makeReq())).status).toBe(200);

    const fourth = await POST(makeReq());
    const fourthBody = (await fourth.json()) as {
      ok: boolean;
      code: string;
      retryAfterSec: number;
      fallbackEmail: string;
    };
    expect(fourth.status).toBe(429);
    expect(fourthBody.code).toBe("RATE_LIMITED");
    expect(fourthBody.retryAfterSec).toBeGreaterThan(0);
    expect(fourthBody.fallbackEmail).toBe("contato@lcastilho.com");
    infoSpy.mockRestore();
  });

  it("returns 502 with fallbackEmail when EmailSender returns PROVIDER_ERROR", async () => {
    const base = createPlatformServices({});
    setPlatformServicesForTest({
      ...base,
      emailSender: {
        send: async () => ({
          ok: false,
          code: "PROVIDER_ERROR",
          detail: "Upstream Resend outage",
        }),
      },
    });

    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.88" },
      body: JSON.stringify({
        name: "Carlos Tech Lead",
        email: "carlos@company.dev",
        message: "We are hiring a Staff TypeScript engineer for our platform team.",
        locale: "pt-br",
      }),
    });

    const res = await POST(req);
    const body = (await res.json()) as {
      ok: boolean;
      code: string;
      fallbackEmail: string;
    };
    expect(res.status).toBe(502);
    expect(body.ok).toBe(false);
    expect(body.code).toBe("PROVIDER_ERROR");
    expect(body.fallbackEmail).toBe("contato@lcastilho.com");
  });
});
