import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.USERS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        isActive: true,
        mfaEnabled: true,
        failedLoginAttempts: true,
        lockedUntil: true,
        lastLoginAt: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            name: true,
            displayName: true,
          },
        },
      },
    }),
    prisma.role.findMany({
      where: { name: "SUPER_ADMIN" },
      orderBy: { name: "asc" },
      include: {
        permissions: { include: { permission: true } },
      },
    }),
  ]);

  return NextResponse.json({ users, roles });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.USERS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  return NextResponse.json(
    { error: "Yagona boshqaruvchi rejimi faol: Aliyev Amirxan dan boshqa xodim qo‘shish taqiqlangan." },
    { status: 403 }
  );
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.USERS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z
    .object({
      id: z.string().min(1),
      roleName: z.enum(["SUPER_ADMIN"]).optional(),
      isActive: z.boolean().optional(),
      unlockAccount: z.boolean().optional(),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri ma’lumot." }, { status: 400 });
  }

  if (parsed.data.id === auth.ctx.user.id && (parsed.data.isActive === false || (parsed.data.roleName && parsed.data.roleName !== "SUPER_ADMIN"))) {
    return NextResponse.json(
      { error: "Asosiy Super Admin hisobining rolini pasaytirish yoki faolsizlantirish mumkin emas." },
      { status: 400 }
    );
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.roleName) {
    const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
    if (role) updateData.roleId = role.id;
  }
  if (parsed.data.isActive !== undefined) {
    updateData.isActive = parsed.data.isActive;
    if (!parsed.data.isActive) {
      await prisma.session.updateMany({
        where: { userId: parsed.data.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }
  if (parsed.data.unlockAccount) {
    updateData.failedLoginAttempts = 0;
    updateData.lockedUntil = null;
  }

  const updated = await prisma.user.update({
    where: { id: parsed.data.id },
    data: updateData,
    select: {
      id: true,
      email: true,
      isActive: true,
      role: { select: { name: true, displayName: true } },
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "USER_UPDATE",
    resourceType: "user",
    resourceId: updated.id,
    details: updateData,
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ user: updated });
}
