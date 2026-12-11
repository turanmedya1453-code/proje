import { NextRequest, NextResponse } from "next/server";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { ANALYTICS_OPTOUT_COOKIE, VISITOR_COOKIE_NAME } from "@/lib/analytics/visitor";

export async function GET(request: NextRequest) {
  const dnt = request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1";
  const optedOut = request.cookies.get(ANALYTICS_OPTOUT_COOKIE)?.value === "1" || dnt;
  return NextResponse.json({ optedOut, dnt });
}

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin rejected" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const optOut = Boolean(body?.optOut);

  const response = NextResponse.json({ optedOut: optOut });
  const secure = process.env.ALLOW_INSECURE_LOCAL_COOKIES === "true"
    ? false
    : process.env.NODE_ENV === "production";

  if (optOut) {
    response.cookies.set(ANALYTICS_OPTOUT_COOKIE, "1", {
      httpOnly: false,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
    });
    response.cookies.set(VISITOR_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  } else {
    response.cookies.set(ANALYTICS_OPTOUT_COOKIE, "", {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}
