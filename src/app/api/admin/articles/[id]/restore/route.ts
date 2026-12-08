import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { estimateReadingTimeMinutes } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, [PERMISSIONS.ARTICLES_EDIT_OWN, PERMISSIONS.ARTICLES_EDIT_ANY]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = z.object({ revisionId: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Versiya ID si ko‘rsatilmagan." }, { status: 400 });
  }

  const article = await prisma.article.findFirst({
    where: { id, deletedAt: null },
    include: { revisions: { orderBy: { revisionNumber: "desc" }, take: 1 } },
  });
  if (!article) {
    return NextResponse.json({ error: "Maqola topilmadi." }, { status: 404 });
  }

  const canEditAny = auth.ctx.permissions.has(PERMISSIONS.ARTICLES_EDIT_ANY);
  if (!canEditAny && article.createdByUserId !== auth.ctx.user.id) {
    return NextResponse.json({ error: "Ruxsat yo‘q." }, { status: 403 });
  }

  const targetRevision = await prisma.articleRevision.findFirst({
    where: { id: parsed.data.revisionId, articleId: id },
  });
  if (!targetRevision) {
    return NextResponse.json({ error: "Tanlangan versiya topilmadi." }, { status: 404 });
  }

  const nextNum = (article.revisions[0]?.revisionNumber ?? 0) + 1;

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.article.update({
      where: { id },
      data: {
        title: targetRevision.title,
        excerpt: targetRevision.excerpt,
        contentHtml: targetRevision.contentHtml,
        readingTimeMinutes: estimateReadingTimeMinutes(targetRevision.contentHtml),
      },
    });
    await tx.articleRevision.create({
      data: {
        articleId: id,
        revisionNumber: nextNum,
        title: targetRevision.title,
        excerpt: targetRevision.excerpt,
        contentHtml: targetRevision.contentHtml,
        changeSummary: `Versiya #${targetRevision.revisionNumber} dan tiklandi`,
        editedByUserId: auth.ctx.user.id,
      },
    });
    return res;
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "ARTICLE_REVISION_RESTORE",
    resourceType: "article",
    resourceId: id,
    details: { restoredFromRevision: targetRevision.revisionNumber, newRevision: nextNum },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ article: updated });
}
