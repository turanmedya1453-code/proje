import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getAuthContext, rotateUserSession, setSessionCookie, SESSION_COOKIE_NAME } from "@/lib/security/rbac";
import { verifyAndConsumeRecoveryCode, verifyTotpCode } from "@/lib/security/mfa";
import { checkRateLimit, getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { verifyCsrfToken, verifyRequestOrigin } from "@/lib/security/csrf";
import { recordAuditLog } from "@/lib/security/audit";
import { mfaVerifySchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "So‘rov manbasi (Origin) tasdiqlanmadi." }, { status: 403 });
  }

  const ctx = await getAuthContext({ allowPendingMfa: true });
  if (!ctx) {
    return NextResponse.json({ error: "Sessiya topilmadi." }, { status: 401 });
  }

  const csrfHeader = request.headers.get("x-csrf-token");
  if (!verifyCsrfToken(csrfHeader, ctx.session.id, ctx.session.csrfSecret)) {
    return NextResponse.json({ error: "CSRF tokeni yaroqsiz." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`mfa:${ctx.user.id}:${ip}`, 10, 10 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Juda ko‘p MFA urinishlari." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Yaroqsiz JSON." }, { status: 400 });
  }

  const parsed = mfaVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Tasdiqlash kodi noto‘g‘ri." }, { status: 400 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: ctx.user.id } });
  if (!dbUser || !dbUser.mfaEnabled || !dbUser.mfaSecretEncrypted) {
    return NextResponse.json({ error: "MFA faollashtirilmagan." }, { status: 400 });
  }

  let verified = verifyTotpCode(dbUser.mfaSecretEncrypted, parsed.data.code);
  let usedRecovery = false;

  if (!verified) {
    const recovery = await verifyAndConsumeRecoveryCode(dbUser.mfaRecoveryHashes, parsed.data.code);
    if (recovery.valid) {
      verified = true;
      usedRecovery = true;
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { mfaRecoveryHashes: recovery.remainingHashesJson },
      });
    }
  }

  if (!verified) {
    await recordAuditLog({
      userId: dbUser.id,
      action: "AUTH_MFA_FAILED",
      resourceType: "auth",
      ipAddress: ip,
      userAgent: getUserAgent(request),
    });
    return NextResponse.json({ error: "Tasdiqlash kodi noto‘g‘ri." }, { status: 401 });
  }

  // Rotate session upon MFA elevation
  const rotated = await rotateUserSession(ctx.session.id, dbUser.id, true, request);

  await recordAuditLog({
    userId: dbUser.id,
    action: "AUTH_MFA_SUCCESS",
    resourceType: "auth",
    resourceId: rotated.session.id,
    details: { usedRecovery },
    ipAddress: ip,
    userAgent: getUserAgent(request),
  });

  const cookieStore = await cookies();
  void cookieStore.get(SESSION_COOKIE_NAME);

  const response = NextResponse.json({
    ok: true,
    csrfToken: rotated.csrfToken,
  });
  setSessionCookie(response, rotated.rawToken, rotated.session.expiresAt);
  return response;
}
