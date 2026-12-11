import { isLocale } from "@portfolio/content/client";
import { type NextRequest, NextResponse } from "next/server";
import { LOCALE_COOKIE_NAME, negotiateLocale } from "./modules/i18n";

const PUBLIC_FILE_REGEX = /\.[a-z0-9]+$/i;
const BYPASS_PREFIXES = ["/api", "/_next", "/brand", "/resume"] as const;

function isBypassedPath(pathname: string): boolean {
  return BYPASS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (
    isBypassedPath(pathname) ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    PUBLIC_FILE_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const firstSegment = pathname.split("/")[1];
  if (firstSegment && isLocale(firstSegment)) {
    return NextResponse.next();
  }

  const locale = negotiateLocale(
    request.cookies.get(LOCALE_COOKIE_NAME)?.value,
    request.headers.get("accept-language") ?? undefined,
  );
  const targetUrl = request.nextUrl.clone();
  targetUrl.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(targetUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
