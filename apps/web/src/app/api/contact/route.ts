import { DEFAULT_CONTACT_TO_EMAIL, hashClientIp } from "@portfolio/platform";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { extractClientIp, getPlatformServices } from "@/modules/platform/runtime";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  company: z.string().trim().max(100).optional(),
  roleContext: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10).max(2000),
  locale: z.enum(["en", "pt-br"]),
  website: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_INPUT",
        issues: parsed.error.flatten().fieldErrors,
        fallbackEmail: DEFAULT_CONTACT_TO_EMAIL,
      },
      { status: 400 },
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const services = getPlatformServices();
  const ipHash = hashClientIp(extractClientIp(request.headers), services.hashSalt);
  const rate = await services.rateLimiter.check("contact", ipHash, 3, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        retryAfterSec: rate.retryAfterSec,
        fallbackEmail: DEFAULT_CONTACT_TO_EMAIL,
      },
      { status: 429 },
    );
  }

  const result = await services.emailSender.send({
    name: parsed.data.name,
    email: parsed.data.email,
    company: parsed.data.company,
    roleContext: parsed.data.roleContext,
    message: parsed.data.message,
    locale: parsed.data.locale,
  });

  switch (result.ok) {
    case true:
      return NextResponse.json({ ok: true, messageId: result.messageId });
    case false:
      return NextResponse.json(
        {
          ok: false,
          code: result.code,
          fallbackEmail: DEFAULT_CONTACT_TO_EMAIL,
        },
        { status: 502 },
      );
    default: {
      const exhaustive: never = result;
      throw new Error(`Unhandled ContactSendResult: ${String(exhaustive)}`);
    }
  }
}
