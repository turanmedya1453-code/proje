import { NextResponse, type NextRequest } from "next/server";
import { buildSecurityHeaders } from "@/lib/security/headers";
import { getAdminBasePath } from "@/lib/admin-path";

export function middleware(request: NextRequest) {
  const isProd = process.env.NODE_ENV === "production";

  const { pathname } = request.nextUrl;
  const reqHost = (request.headers.get("host") || "").toLowerCase();

  // Enforce HTTPS behind reverse proxies when ENFORCE_HTTPS=true
  // Exempt internal Railway healthcheck probes so /api/public/sync always answers 200 OK
  if (
    isProd &&
    process.env.ENFORCE_HTTPS === "true" &&
    pathname !== "/api/public/sync" &&
    reqHost !== "healthcheck.railway.app"
  ) {
    const proto = request.headers.get("x-forwarded-proto");
    if (proto && proto !== "https") {
      const url = request.nextUrl.clone();
      url.protocol = "https:";
      return NextResponse.redirect(url, 308);
    }
  }

  const secretBase = getAdminBasePath();

  // Hide default /admin paths completely (return 404 to normal users & scanners)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/_hidden_admin_404";
    const resp = NextResponse.rewrite(notFoundUrl, { status: 404 });
    const secHeaders = buildSecurityHeaders(isProd);
    for (const [key, val] of Object.entries(secHeaders)) {
      resp.headers.set(key, val);
    }
    resp.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return resp;
  }

  // Handle secret admin portal path
  if (pathname === secretBase || pathname.startsWith(`${secretBase}/`)) {
    const subPath = pathname.slice(secretBase.length);
    const isPublicAuthRoute = subPath === "/login" || subPath === "/reset-password";

    if (!isPublicAuthRoute) {
      const sessionCookie = request.cookies.get("turan_session")?.value;
      if (!sessionCookie) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = `${secretBase}/login`;
        loginUrl.search = "";
        const redir = NextResponse.redirect(loginUrl);
        redir.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        redir.headers.set("Cache-Control", "no-store");
        return redir;
      }
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-turan-route-scope", "admin");

    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/admin${subPath}`;
    const response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
    const secHeaders = buildSecurityHeaders(isProd);
    for (const [key, val] of Object.entries(secHeaders)) {
      response.headers.set(key, val);
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  const isGamesRoute = pathname === "/oyunlar" || pathname.startsWith("/oyunlar/");
  requestHeaders.set("x-turan-route-scope", isGamesRoute ? "games" : "public");

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  const secHeaders = buildSecurityHeaders(isProd);
  for (const [key, val] of Object.entries(secHeaders)) {
    response.headers.set(key, val);
  }
  if (!pathname.startsWith("/brand/") && !pathname.startsWith("/api/media/") && pathname !== "/ads.txt") {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
