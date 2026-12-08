import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashPassword, hashToken } from "@/lib/security/crypto";
import { checkRateLimit, getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { recordAuditLog } from "@/lib/security/audit";
import { passwordResetConfirmSchema, passwordResetRequestSchema } from "@/lib/validation/schemas";
import { getAdminBasePath } from "@/lib/admin-path";

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin tasdiqlanmadi." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`pwreset:${ip}`, 5, 15 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Juda ko‘p so‘rov. Keyinroq urinib ko‘ring." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = passwordResetRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Yaroqli email kiriting." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (user && user.isActive && !user.deletedAt) {
    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // Write reset notification to secure local outbox when SMTP is not configured
    const outboxDir = path.resolve(process.cwd(), "storage", "outbox");
    await fs.mkdir(outboxDir, { recursive: true });
    await fs.writeFile(
      path.join(outboxDir, `reset-${Date.now()}.json`),
      JSON.stringify(
        {
          to: user.email,
          subject: "TURAN MEDYA — Parolni tiklash havolasi",
          resetUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}${getAdminBasePath()}/reset-password?token=${rawToken}`,
          expiresAt: expiresAt.toISOString(),
        },
        null,
        2
      )
    );

    await recordAuditLog({
      userId: user.id,
      action: "AUTH_PASSWORD_RESET_REQUESTED",
      resourceType: "auth",
      ipAddress: ip,
      userAgent: getUserAgent(request),
    });
  }

  // Always return generic response to prevent account enumeration
  return NextResponse.json({
    ok: true,
    message: "Agar ushbu email tizimda mavjud bo‘lsa, parolni tiklash bo‘yicha ko‘rsatma yuborildi.",
  });
}

export async function PUT(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin tasdiqlanmadi." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = passwordResetConfirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Ma’lumotlar noto‘g‘ri." },
      { status: 400 }
    );
  }

  const tokenHash = hashToken(parsed.data.token);
  const now = new Date();

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!record || record.usedAt || record.expiresAt <= now) {
    return NextResponse.json({ error: "Tiklash tokeni yaroqsiz yoki muddati tugagan." }, { status: 400 });
  }

  const newHash = await hashPassword(parsed.data.newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: {
        passwordHash: newHash,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: now },
    }),
    prisma.session.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: now },
    }),
  ]);

  await recordAuditLog({
    userId: record.userId,
    action: "AUTH_PASSWORD_RESET_COMPLETED",
    resourceType: "auth",
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ ok: true });
}
