import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.COMMENTS_MODERATE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const status = request.nextUrl.searchParams.get("status");
  const where: Record<string, unknown> = { deletedAt: null };
  if (status && status !== "ALL") where.status = status;

  const [comments, blocked] = await Promise.all([
    prisma.comment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        article: { select: { id: true, title: true, slug: true } },
      },
    }),
    prisma.blockedCommenter.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ comments, blocked });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.COMMENTS_MODERATE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z
    .object({
      id: z.string().min(1),
      action: z.enum(["APPROVE", "REJECT", "SPAM", "DELETE", "BLOCK_AUTHOR"]),
      reason: z.string().max(300).optional(),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov." }, { status: 400 });
  }

  const comment = await prisma.comment.findFirst({ where: { id: parsed.data.id, deletedAt: null } });
  if (!comment) {
    return NextResponse.json({ error: "Izoh topilmadi." }, { status: 404 });
  }

  if (parsed.data.action === "DELETE") {
    await prisma.comment.update({ where: { id: comment.id }, data: { deletedAt: new Date() } });
  } else if (parsed.data.action === "BLOCK_AUTHOR") {
    await prisma.$transaction([
      prisma.blockedCommenter.upsert({
        where: { emailOrIp: comment.authorEmail.toLowerCase() },
        create: {
          emailOrIp: comment.authorEmail.toLowerCase(),
          reason: sanitizePlainText(parsed.data.reason || "Haqoratli yoki spam faoliyat", 300),
          blockedById: auth.ctx.user.id,
        },
        update: {},
      }),
      ...(comment.ipHash
        ? [
            prisma.blockedCommenter.upsert({
              where: { emailOrIp: comment.ipHash },
              create: {
                emailOrIp: comment.ipHash,
                reason: sanitizePlainText(parsed.data.reason || "Bloklangan IP", 300),
                blockedById: auth.ctx.user.id,
              },
              update: {},
            }),
          ]
        : []),
      prisma.comment.update({ where: { id: comment.id }, data: { status: "REJECTED" } }),
    ]);
  } else {
    const statusMap = {
      APPROVE: "APPROVED",
      REJECT: "REJECTED",
      SPAM: "SPAM",
    } as const;
    await prisma.comment.update({
      where: { id: comment.id },
      data: { status: statusMap[parsed.data.action] },
    });
  }

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: `COMMENT_${parsed.data.action}`,
    resourceType: "comment",
    resourceId: comment.id,
    details: { authorEmail: comment.authorEmail },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.COMMENTS_MODERATE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const blockId = request.nextUrl.searchParams.get("unblockId");
  if (!blockId) {
    return NextResponse.json({ error: "unblockId talab qilinadi." }, { status: 400 });
  }

  await prisma.blockedCommenter.delete({ where: { id: blockId } }).catch(() => undefined);
  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}
