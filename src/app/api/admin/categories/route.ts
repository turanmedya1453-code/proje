import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { isSafeHttpOrRelativeUrl, sanitizePlainText, slugify } from "@/lib/security/sanitize";
import { categoryInputSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      parent: { select: { id: true, name: true } },
      _count: { select: { articles: { where: { deletedAt: null } } } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.CATEGORIES_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Kategoriya ma’lumotlari noto‘g‘ri." }, { status: 400 });
  }

  const cleanName = sanitizePlainText(parsed.data.name, 100);
  let slug = slugify(parsed.data.slug || cleanName);
  if (!slug) slug = `cat-${Date.now()}`;
  if (await prisma.category.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const safeImg =
    parsed.data.imageUrl && isSafeHttpOrRelativeUrl(parsed.data.imageUrl)
      ? parsed.data.imageUrl.trim()
      : null;

  const category = await prisma.category.create({
    data: {
      name: cleanName,
      slug,
      description: sanitizePlainText(parsed.data.description, 500),
      imageUrl: safeImg,
      parentId: parsed.data.parentId || null,
      sortOrder: parsed.data.sortOrder,
      showInNav: parsed.data.showInNav,
      isActive: parsed.data.isActive,
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "CATEGORY_CREATE",
    resourceType: "category",
    resourceId: category.id,
    details: { name: category.name, slug: category.slug },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ category }, { status: 201 });
}
