
import { NextResponse } from "next/server";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Allow CAPTCHA page and verification API
  if (
    pathname === "/captcha" ||
    pathname.startsWith("/api/captcha/verify")
  ) {
    return NextResponse.next();
  }

  // Allow all API routes.
  // API authentication and RBAC permissions will be
  // handled inside their respective Route Handlers.
  if (pathname.startsWith("/api/")) {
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

  // Redirect unverified website visitors to CAPTCHA
  if (!isVerified) {
    return NextResponse.redirect(
      new URL("/captcha", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
