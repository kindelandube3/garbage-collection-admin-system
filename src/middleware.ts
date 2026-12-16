import { NextRequest, NextResponse } from "next/server";
import { canRoleAccessPath } from "@/lib/auth/roles";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/tracking",
  "/schedules",
  "/requests",
  "/areas",
  "/fleet",
  "/drivers",
  "/customers",
  "/complaints",
  "/disposal",
  "/bills",
  "/plans",
  "/finance",
  "/operations",
  "/analytics",
  "/notifications",
  "/messages",
  "/settings",
  "/admin",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isProtectedPath(pathname)) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!canRoleAccessPath(session.role, pathname)) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/tracking/:path*",
    "/schedules/:path*",
    "/requests/:path*",
    "/areas/:path*",
    "/fleet/:path*",
    "/drivers/:path*",
    "/customers/:path*",
    "/complaints/:path*",
    "/disposal/:path*",
    "/bills/:path*",
    "/plans/:path*",
    "/finance/:path*",
    "/operations/:path*",
    "/analytics/:path*",
    "/notifications/:path*",
    "/messages/:path*",
    "/settings/:path*",
    "/admin/:path*",
  ],
};
