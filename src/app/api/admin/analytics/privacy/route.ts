import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

const privacyActionSchema = z.object({
  action: z.enum(["anonymize_ips", "purge_old"]),
  olderThanDays: z.number().int().min(0).max(3650),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ANALYTICS_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.ctx.user.roleName !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Bu KVKK işlemine yalnızca yetkili ana yönetici erişebilir." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = privacyActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz KVKK işlem parametresi." }, { status: 400 });
  }

  const { action, olderThanDays } = parsed.data;
  const cutoff = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);

  if (action === "anonymize_ips") {
    const [visitsResult, profilesResult] = await prisma.$transaction([
      prisma.visitorVisit.updateMany({
        where: {
          startedAt: { lte: cutoff },
          ipAddress: { not: null },
        },
        data: {
          ipAddress: null,
          ipAnonymized: true,
        },
      }),
      prisma.visitorProfile.updateMany({
        where: {
          lastSeenAt: { lte: cutoff },
          lastIp: { not: null },
        },
        data: {
          lastIp: null,
        },
      }),
    ]);

    await recordAuditLog({
      userId: auth.ctx.user.id,
      action: "ANALYTICS_KVKK_ANONYMIZE",
      resourceType: "analytics",
      details: { olderThanDays, anonymizedVisits: visitsResult.count, anonymizedProfiles: profilesResult.count },
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      ok: true,
      affectedVisits: visitsResult.count,
      affectedProfiles: profilesResult.count,
    });
  }

  // Purge expired visitor records older than cutoff (cascade deletes pageviews)
  const [deletedVisits, deletedProfiles] = await prisma.$transaction([
    prisma.visitorVisit.deleteMany({
      where: { lastActiveAt: { lte: cutoff } },
    }),
    prisma.visitorProfile.deleteMany({
      where: {
        lastSeenAt: { lte: cutoff },
        visits: { none: {} },
      },
    }),
  ]);

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "ANALYTICS_KVKK_PURGE",
    resourceType: "analytics",
    details: { olderThanDays, deletedVisits: deletedVisits.count, deletedProfiles: deletedProfiles.count },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({
    ok: true,
    affectedVisits: deletedVisits.count,
    affectedProfiles: deletedProfiles.count,
  });
}
