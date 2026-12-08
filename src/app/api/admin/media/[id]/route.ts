import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { deleteStoredMedia, sanitizeFolderName } from "@/lib/security/upload";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.MEDIA_UPLOAD);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = z
    .object({
      altText: z.string().max(300).optional(),
      caption: z.string().max(400).optional(),
      folder: z.string().max(40).optional(),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Ma’lumotlar noto‘g‘ri." }, { status: 400 });
  }

  const existing = await prisma.media.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    return NextResponse.json({ error: "Fayl topilmadi." }, { status: 404 });
  }

  const updated = await prisma.media.update({
    where: { id },
    data: {
      altText: parsed.data.altText !== undefined ? sanitizePlainText(parsed.data.altText, 300) : existing.altText,
      caption: parsed.data.caption !== undefined ? sanitizePlainText(parsed.data.caption, 400) : existing.caption,
      folder: parsed.data.folder !== undefined ? sanitizeFolderName(parsed.data.folder) : existing.folder,
    },
  });

  return NextResponse.json({ media: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.MEDIA_DELETE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.media.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    return NextResponse.json({ error: "Fayl topilmadi." }, { status: 404 });
  }

  await prisma.media.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await deleteStoredMedia(existing.storageKey, existing.storageDriver);

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "MEDIA_DELETE",
    resourceType: "media",
    resourceId: id,
    details: { originalName: existing.originalName },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ ok: true });
}
