import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  clearSessionCookie,
  getAuthContext,
  revokeSessionByToken,
  SESSION_COOKIE_NAME,
} from "@/lib/security/rbac";
import { verifyCsrfToken, verifyRequestOrigin } from "@/lib/security/csrf";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin tasdiqlanmadi." }, { status: 403 });
  }

  const ctx = await getAuthContext({ allowPendingMfa: true });
  if (ctx) {
    const csrfHeader = request.headers.get("x-csrf-token");
    if (!verifyCsrfToken(csrfHeader, ctx.session.id, ctx.session.csrfSecret)) {
      return NextResponse.json({ error: "CSRF tokeni yaroqsiz." }, { status: 403 });
    }
    await recordAuditLog({
      userId: ctx.user.id,
      action: "AUTH_LOGOUT",
      resourceType: "auth",
      resourceId: ctx.session.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    });
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  await revokeSessionByToken(rawToken);

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
