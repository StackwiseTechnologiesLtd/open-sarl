import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, isAdminAuthDisabled, isAdminAuthConfigured } from "@/lib/admin-config";
import {
  isAdminLoginPath,
  isAdminProtectedPath,
  localeFromPath,
  safeAdminReturnPath,
} from "@/lib/admin-paths";
import { verifyAdminSessionValue } from "@/lib/admin-session";

function preferredLocale(header: string | null) {
  const first = header?.split(",")[0]?.split("-")[0]?.trim().toLowerCase();
  return first === "en" ? "en" : "fr";
}

async function applyAdminGate(request: NextRequest): Promise<NextResponse | null> {
  if (isAdminAuthDisabled()) return null;

  const { pathname } = request.nextUrl;

  if (isAdminProtectedPath(pathname)) {
    const token = request.cookies.get(adminCookie.name)?.value;
    const ok = await verifyAdminSessionValue(token);
    if (!ok) {
      const locale = localeFromPath(pathname);
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = `/${locale}/admin/login`;
      const next = pathname + request.nextUrl.search;
      loginUrl.searchParams.set("next", next);
      return NextResponse.redirect(loginUrl);
    }
    return null;
  }

  if (isAdminLoginPath(pathname) && isAdminAuthConfigured()) {
    const token = request.cookies.get(adminCookie.name)?.value;
    const ok = await verifyAdminSessionValue(token);
    if (ok) {
      const locale = localeFromPath(pathname);
      const next = safeAdminReturnPath(request.nextUrl.searchParams.get("next"), locale);
      const url = request.nextUrl.clone();
      url.pathname = next;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const gate = await applyAdminGate(request);
  if (gate) return gate;

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const first = pathname.split("/")[1];

  if (first === "fr" || first === "en") {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", first);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const locale = preferredLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};