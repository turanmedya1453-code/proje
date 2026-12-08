import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/security/crypto";
import { checkRateLimit, getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { createUserSession, setSessionCookie } from "@/lib/security/rbac";
import { recordAuditLog } from "@/lib/security/audit";
import { loginSchema } from "@/lib/validation/schemas";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "So‘rov manbasi (Origin) tasdiqlanmadi." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const ua = getUserAgent(request);

  const ipLimit = await checkRateLimit(`login:ip:${ip}`, 15, 15 * 60);
  if (!ipLimit.allowed) {
    await recordAuditLog({
      action: "AUTH_LOGIN_RATE_LIMITED",
      resourceType: "auth",
      ipAddress: ip,
      userAgent: ua,
    });
    return NextResponse.json(
      { error: "Juda ko‘p urinish. Iltimos, 15 daqiqadan so‘ng qayta urinib ko‘ring." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Yaroqsiz JSON formati." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Email/login yoki parol formati noto‘g‘ri." }, { status: 400 });
  }

  const identifier = parsed.data.identifier.trim().toLowerCase();
  const user = await prisma.user.findFirst({
    where: {
      deletedAt: null,
      username: identifier,
    },
    include: {
      role: true,
    },
  });

  if (!user || !user.isActive) {
    await recordAuditLog({
      action: "AUTH_LOGIN_FAILED",
      resourceType: "auth",
      details: { identifier, reason: "user_not_found_or_inactive" },
      ipAddress: ip,
      userAgent: ua,
    });
    return NextResponse.json({ error: "Login yoki parol noto‘g‘ri." }, { status: 401 });
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await recordAuditLog({
      userId: user.id,
      action: "AUTH_LOGIN_BLOCKED_LOCKED",
      resourceType: "auth",
      ipAddress: ip,
      userAgent: ua,
    });
    return NextResponse.json(
      { error: "Hisob vaqtincha bloklangan. Iltimos, keyinroq urinib ko‘ring." },
      { status: 423 }
    );
  }

  const valid = await verifyPassword(user.passwordHash, parsed.data.password);
  if (!valid) {
    const newAttempts = user.failedLoginAttempts + 1;
    const lockUntil =
      newAttempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000) : null;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: newAttempts,
        lockedUntil: lockUntil,
      },
    });

    await recordAuditLog({
      userId: user.id,
      action: "AUTH_LOGIN_FAILED",
      resourceType: "auth",
      details: { attempts: newAttempts, locked: Boolean(lockUntil) },
      ipAddress: ip,
      userAgent: ua,
    });

    return NextResponse.json({ error: "Login yoki parol noto‘g‘ri." }, { status: 401 });
  }

  // Successful primary credential verification
  const mfaRequired = user.mfaEnabled;
  const { rawToken, session, csrfToken } = await createUserSession(user.id, !mfaRequired, request);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      lastLoginIp: ip,
    },
  });

  await recordAuditLog({
    userId: user.id,
    action: mfaRequired ? "AUTH_PRIMARY_PASSED_MFA_PENDING" : "AUTH_LOGIN_SUCCESS",
    resourceType: "auth",
    resourceId: session.id,
    ipAddress: ip,
    userAgent: ua,
  });

  const response = NextResponse.json({
    ok: true,
    mfaRequired,
    csrfToken,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      roleName: user.role.name,
      roleDisplayName: user.role.displayName,
    },
  });

  setSessionCookie(response, rawToken, session.expiresAt);
  return response;
}
