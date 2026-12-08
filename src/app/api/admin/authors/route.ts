import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { isSafeHttpOrRelativeUrl, sanitizePlainText, slugify } from "@/lib/security/sanitize";
import { authorInputSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const authors = await prisma.author.findMany({
    where: { deletedAt: null },
    orderBy: [{ isChiefAuthor: "desc" }, { name: "asc" }],
    include: {
      user: { select: { id: true, email: true, role: { select: { name: true, displayName: true } } } },
      _count: { select: { articles: { where: { deletedAt: null } } } },
    },
  });

  return NextResponse.json({ authors });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.AUTHORS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = authorInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Muallif ma’lumotlari noto‘g‘ri." }, { status: 400 });
  }

  const cleanName = sanitizePlainText(parsed.data.name, 120);
  let slug = slugify(parsed.data.slug || cleanName);
  if (!slug) slug = `author-${Date.now()}`;
  if (await prisma.author.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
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

  const author = await prisma.author.create({
    data: {
      name: cleanName,
      slug,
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
    action: "AUTHOR_CREATE",
    resourceType: "author",
    resourceId: author.id,
    details: { name: author.name },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ author }, { status: 201 });
}
