import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/security/rbac";
import { generateMfaEnrollment, verifyTotpCode } from "@/lib/security/mfa";
import { verifyPassword } from "@/lib/security/crypto";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const enrollment = await generateMfaEnrollment(auth.ctx.user.email);
  await prisma.user.update({
    where: { id: auth.ctx.user.id },
    data: {
      mfaSecretEncrypted: enrollment.encryptedSecret,
      mfaRecoveryHashes: JSON.stringify(enrollment.recoveryCodeHashes),
    },
  });

  return NextResponse.json({
    qrDataUrl: enrollment.qrDataUrl,
    secretBase32: enrollment.secretBase32,
    recoveryCodes: enrollment.recoveryCodes,
  });
}

export async function PUT(request: NextRequest) {
  const auth = await requireApiAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z.object({ code: z.string().trim().min(6).max(10) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "6 xonali TOTP kodini kiriting." }, { status: 400 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: auth.ctx.user.id } });
  if (!dbUser?.mfaSecretEncrypted) {
    return NextResponse.json({ error: "Avval MFA sozlashni boshlang." }, { status: 400 });
  }

  if (!verifyTotpCode(dbUser.mfaSecretEncrypted, parsed.data.code)) {
    return NextResponse.json({ error: "Kod tasdiqlanmadi. Qurilmangiz vaqtini tekshiring." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: dbUser.id },
      data: { mfaEnabled: true },
    }),
    prisma.session.update({
      where: { id: auth.ctx.session.id },
      data: { mfaVerified: true },
    }),
  ]);

  await recordAuditLog({
    userId: dbUser.id,
    action: "AUTH_MFA_ENABLED",
    resourceType: "auth",
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ ok: true, mfaEnabled: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z.object({ password: z.string().min(8) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "MFA ni o‘chirish uchun parolingizni kiriting." }, { status: 400 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: auth.ctx.user.id } });
  if (!dbUser || !(await verifyPassword(dbUser.passwordHash, parsed.data.password))) {
    return NextResponse.json({ error: "Parol noto‘g‘ri." }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: dbUser.id },
    data: { mfaEnabled: false, mfaSecretEncrypted: null, mfaRecoveryHashes: null },
  });

  await recordAuditLog({
    userId: dbUser.id,
    action: "AUTH_MFA_DISABLED",
    resourceType: "auth",
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ ok: true, mfaEnabled: false });
}
