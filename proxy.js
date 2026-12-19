import { NextResponse } from "next/server";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // CAPTCHA page and verification API should remain accessible
  if (
    pathname === "/captcha" ||
    pathname.startsWith("/api/captcha/verify")
  ) {
    return NextResponse.next();
  }

  // Allow Next.js internal assets and static files
  if (
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  // Check CAPTCHA verification cookie
  const isVerified =
    request.cookies.get("captcha_verified")?.value === "true";

  if (!isVerified) {
    return NextResponse.redirect(
      new URL("/captcha", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image).*)",
  ],
};