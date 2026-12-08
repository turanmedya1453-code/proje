import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { isSafeHttpOrRelativeUrl, sanitizePlainText, slugify } from "@/lib/security/sanitize";
import { categoryInputSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.CATEGORIES_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.category.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    return NextResponse.json({ error: "Kategoriya topilmadi." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Kategoriya ma’lumotlari noto‘g‘ri." }, { status: 400 });
  }

  const cleanName = sanitizePlainText(parsed.data.name, 100);
  let nextSlug = existing.slug;
  if (parsed.data.slug && slugify(parsed.data.slug) && slugify(parsed.data.slug) !== existing.slug) {
    const candidate = slugify(parsed.data.slug);
    const conflict = await prisma.category.findFirst({
      where: { slug: candidate, NOT: { id } },
      select: { id: true },
    });
    if (!conflict) nextSlug = candidate;
  }

  const safeImg =
    parsed.data.imageUrl && isSafeHttpOrRelativeUrl(parsed.data.imageUrl)
      ? parsed.data.imageUrl.trim()
      : null;

  const updated = await prisma.category.update({
    where: { id },
    data: {
      name: cleanName,
      slug: nextSlug,
      description: sanitizePlainText(parsed.data.description, 500),
      imageUrl: safeImg,
      parentId: parsed.data.parentId && parsed.data.parentId !== id ? parsed.data.parentId : null,
      sortOrder: parsed.data.sortOrder,
      showInNav: parsed.data.showInNav,
      isActive: parsed.data.isActive,
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "CATEGORY_UPDATE",
    resourceType: "category",
    resourceId: id,
    details: { name: updated.name },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ category: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.CATEGORIES_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const count = await prisma.article.count({ where: { categoryId: id, deletedAt: null } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Bu kategoriyada ${count} ta maqola mavjud. Avval ularni boshqa kategoriyaga o‘tkazing.` },
      { status: 400 }
    );
  }

  await prisma.category.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false, showInNav: false },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "CATEGORY_DELETE",
    resourceType: "category",
    resourceId: id,
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}
