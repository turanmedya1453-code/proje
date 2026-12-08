import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/security/crypto";
import { requireApiAuth, rotateUserSession, setSessionCookie } from "@/lib/security/rbac";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { passwordResetConfirmSchema } from "@/lib/validation/schemas";

const changeCredentialsSchema = z.object({
  currentPassword: z.string().min(8).max(200),
  newUsername: z
    .string()
    .trim()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/, "Username format invalid")
    .optional()
    .or(z.literal("")),
  newPassword: passwordResetConfirmSchema.shape.newPassword.optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = changeCredentialsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Noto‘g‘ri ma’lumot." },
      { status: 400 }
    );
  }

  const { currentPassword, newUsername, newPassword } = parsed.data;
  if (!newUsername && !newPassword) {
    return NextResponse.json(
      { error: "Yangi login yoki yangi parolni kiriting." },
      { status: 400 }
    );
  }

  const dbUser = await prisma.user.findUnique({ where: { id: auth.ctx.user.id } });
  if (!dbUser || !dbUser.isActive || dbUser.deletedAt) {
    return NextResponse.json({ error: "Foydalanuvchi topilmadi." }, { status: 404 });
  }

  const valid = await verifyPassword(dbUser.passwordHash, currentPassword);
  if (!valid) {
    await recordAuditLog({
      userId: dbUser.id,
      action: "AUTH_CREDENTIAL_CHANGE_FAILED",
      resourceType: "auth",
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    });
    return NextResponse.json({ error: "Joriy parol noto‘g‘ri." }, { status: 401 });
  }

  const updateData: Record<string, unknown> = {};
  if (newUsername && newUsername.toLowerCase() !== dbUser.username) {
    const taken = await prisma.user.findFirst({
      where: { username: newUsername.toLowerCase(), NOT: { id: dbUser.id } },
    });
    if (taken) {
      return NextResponse.json({ error: "Bu foydalanuvchi nomi band." }, { status: 409 });
    }
    updateData.username = newUsername.toLowerCase();
  }

  if (newPassword) {
    updateData.passwordHash = await hashPassword(newPassword);
  }

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ ok: true, message: "O‘zgarish kiritilmadi.", username: dbUser.username });
  }

  const updated = await prisma.user.update({
    where: { id: dbUser.id },
    data: updateData,
    select: { id: true, username: true },
  });

  // Revoke other active sessions & rotate current session on credential change
  await prisma.session.updateMany({
    where: { userId: dbUser.id, revokedAt: null, NOT: { id: auth.ctx.session.id } },
    data: { revokedAt: new Date() },
  });

  const rotated = await rotateUserSession(
    auth.ctx.session.id,
    dbUser.id,
    auth.ctx.session.mfaVerified,
    request
  );

  await recordAuditLog({
    userId: dbUser.id,
    action: "AUTH_CREDENTIALS_UPDATED",
    resourceType: "auth",
    details: { usernameChanged: Boolean(updateData.username), passwordChanged: Boolean(updateData.passwordHash) },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  const response = NextResponse.json({
    ok: true,
    username: updated.username,
    csrfToken: rotated.csrfToken,
  });
  setSessionCookie(response, rotated.rawToken, rotated.session.expiresAt);
  return response;
}
