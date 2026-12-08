import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { isSafeHttpOrRelativeUrl, sanitizePlainText, slugify } from "@/lib/security/sanitize";
import { authorInputSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.AUTHORS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.author.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    return NextResponse.json({ error: "Muallif topilmadi." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = authorInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Muallif ma’lumotlari noto‘g‘ri." }, { status: 400 });
  }

  const cleanName = sanitizePlainText(parsed.data.name, 120);
  let nextSlug = existing.slug;
  if (parsed.data.slug && slugify(parsed.data.slug) && slugify(parsed.data.slug) !== existing.slug) {
    const candidate = slugify(parsed.data.slug);
    const conflict = await prisma.author.findFirst({
      where: { slug: candidate, NOT: { id } },
      select: { id: true },
    });
    if (!conflict) nextSlug = candidate;
  }

  const safeAvatar =
    parsed.data.avatarUrl && isSafeHttpOrRelativeUrl(parsed.data.avatarUrl)
      ? parsed.data.avatarUrl.trim()
      : null;

  const safeSocial: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed.data.socialLinks || {})) {
    if (v && isSafeHttpOrRelativeUrl(v)) {
      safeSocial[k] = v.trim();
    }
  }

  const updated = await prisma.author.update({
    where: { id },
    data: {
      name: cleanName,
      slug: nextSlug,
      title: sanitizePlainText(parsed.data.title, 160),
      bio: sanitizePlainText(parsed.data.bio, 3000),
      avatarUrl: safeAvatar,
      email: parsed.data.email || null,
      socialLinks: JSON.stringify(safeSocial),
      isChiefAuthor: parsed.data.isChiefAuthor,
      isActive: parsed.data.isActive,
      userId: parsed.data.userId || null,
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "AUTHOR_UPDATE",
    resourceType: "author",
    resourceId: id,
    details: { name: updated.name },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ author: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.AUTHORS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const articleCount = await prisma.article.count({ where: { authorId: id, deletedAt: null } });
  if (articleCount > 0) {
    return NextResponse.json(
      { error: `Bu muallifga ${articleCount} ta maqola biriktirilgan.` },
      { status: 400 }
    );
  }

  await prisma.author.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });

  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}
