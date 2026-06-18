import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE, PLATFORM_TOKEN_COOKIE } from "@/lib/auth-cookies";

const PLATFORM_ADMIN_HOSTS = ["admin", "admin.localhost"];
const AUTH_REQUIRED = (process.env.NEXT_PUBLIC_APP_ENV ?? "demo") !== "demo";
const PUBLIC_PATHS = ["/auth/login", "/auth/callback"];

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const hostname = host.split(":")[0].toLowerCase();
  const pathname = request.nextUrl.pathname;
  const isPlatformAdmin =
    PLATFORM_ADMIN_HOSTS.includes(hostname) || hostname.startsWith("admin.");

  const token = request.nextUrl.searchParams.get("token");
  const platformToken = request.nextUrl.searchParams.get("platform_token");

  let response: NextResponse;

  if (isPlatformAdmin) {
    const url = request.nextUrl.clone();
    if (url.pathname.startsWith("/platform-admin")) {
      response = NextResponse.next();
    } else {
      url.pathname =
        url.pathname === "/" ? "/platform-admin" : `/platform-admin${url.pathname}`;
      response = NextResponse.rewrite(url);
    }
  } else {
    response = NextResponse.next();
  }

  if (token) {
    response.cookies.set(ACCESS_TOKEN_COOKIE, token, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    const clean = request.nextUrl.clone();
    clean.searchParams.delete("token");
    clean.searchParams.delete("platform_token");
    const redirect = NextResponse.redirect(clean);
    redirect.cookies.set(ACCESS_TOKEN_COOKIE, token, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    if (platformToken) {
      redirect.cookies.set(PLATFORM_TOKEN_COOKIE, platformToken, {
        path: "/",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return redirect;
  }

  if (platformToken) {
    response.cookies.set(PLATFORM_TOKEN_COOKIE, platformToken, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  if (AUTH_REQUIRED && !PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    const cookieName = isPlatformAdmin ? PLATFORM_TOKEN_COOKIE : ACCESS_TOKEN_COOKIE;
    const hasToken = request.cookies.get(cookieName)?.value;
    if (!hasToken) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/auth/login";
      loginUrl.searchParams.set("next", pathname === "/" ? defaultRedirect(isPlatformAdmin) : pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

function defaultRedirect(isPlatformAdmin: boolean): string {
  return isPlatformAdmin ? "/platform-admin" : "/dashboard";
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
