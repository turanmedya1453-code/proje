import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import {
  estimateReadingTimeMinutes,
  isSafeHttpOrRelativeUrl,
  sanitizeArticleHtml,
  sanitizePlainText,
  slugify,
} from "@/lib/security/sanitize";
import { articleInputSchema, formatZodIssue } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status");
  const type = searchParams.get("type");
  const q = sanitizePlainText(searchParams.get("q") || "", 120);

  const canEditAny = auth.ctx.permissions.has(PERMISSIONS.ARTICLES_EDIT_ANY);

  const where: Record<string, unknown> = { deletedAt: null };
  if (!canEditAny) {
    where.createdByUserId = auth.ctx.user.id;
  }
  if (status && status !== "ALL") {
    where.status = status;
  }
  if (type && type !== "ALL") {
    where.articleType = type;
  }
  if (q) {
    where.OR = [{ title: { contains: q } }, { excerpt: { contains: q } }];
  }

  const articles = await prisma.article.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      author: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: { select: { name: true, slug: true } } } },
    },
  });

  return NextResponse.json({ articles });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_CREATE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = articleInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodIssue(parsed.error, "Maqola ma’lumotlari noto‘g‘ri.") },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Enforce publish permission server-side
  if ((data.status === "PUBLISHED" || data.status === "SCHEDULED") && !auth.ctx.permissions.has(PERMISSIONS.ARTICLES_PUBLISH)) {
    return NextResponse.json(
      { error: "Sizda maqolani nashr qilish yoki rejalashtirish huquqi yo‘q. Qoralama sifatida saqlang." },
      { status: 403 }
    );
  }

  if (data.status === "SCHEDULED" && (!data.scheduledFor || Number.isNaN(Date.parse(data.scheduledFor)))) {
    return NextResponse.json({ error: "Rejalashtirilgan nashr sanasini kiriting." }, { status: 400 });
  }

  const cleanTitle = sanitizePlainText(data.title, 400);
  const cleanHtml = sanitizeArticleHtml(data.contentHtml);
  const plainBody = sanitizePlainText(cleanHtml, 2000);
  if (cleanTitle.length < 2) {
    return NextResponse.json({ error: "Sarlavha kamida 2 ta belgidan iborat bo‘lishi kerak." }, { status: 400 });
  }
  if (!plainBody && !/<(img|iframe|video|table|hr)\b/i.test(cleanHtml)) {
    return NextResponse.json({ error: "Maqola matni bo‘sh bo‘lishi mumkin emas." }, { status: 400 });
  }

  const [categoryExists, authorExists] = await Promise.all([
    prisma.category.findFirst({ where: { id: data.categoryId, deletedAt: null }, select: { id: true } }),
    prisma.author.findFirst({ where: { id: data.authorId, deletedAt: null }, select: { id: true } }),
  ]);
  if (!categoryExists) {
    return NextResponse.json({ error: "Tanlangan kategoriya topilmadi." }, { status: 400 });
  }
  if (!authorExists) {
    return NextResponse.json({ error: "Tanlangan muallif topilmadi." }, { status: 400 });
  }

  const cleanExcerpt =
    sanitizePlainText(data.excerpt || "", 2000) ||
    (plainBody.length > 220 ? `${plainBody.slice(0, 217).trim()}...` : plainBody) ||
    cleanTitle;

  let baseSlug = slugify(data.slug || cleanTitle);
  if (!baseSlug) baseSlug = `article-${Date.now()}`;
  let finalSlug = baseSlug;
  let suffix = 1;
  while (await prisma.article.findUnique({ where: { slug: finalSlug }, select: { id: true } })) {
    finalSlug = `${baseSlug}-${suffix++}`;
  }

  const safeCover = data.coverImageUrl && isSafeHttpOrRelativeUrl(data.coverImageUrl) ? data.coverImageUrl.trim() : null;
  const safeOg = data.ogImageUrl && isSafeHttpOrRelativeUrl(data.ogImageUrl) ? data.ogImageUrl.trim() : null;
  const safeCanonical = data.canonicalUrl && isSafeHttpOrRelativeUrl(data.canonicalUrl) ? data.canonicalUrl.trim() : null;
  const safeSources = data.sources
    .filter((s) => s.label && isSafeHttpOrRelativeUrl(s.url))
    .map((s) => ({ label: sanitizePlainText(s.label, 200), url: s.url.trim() }));

  const now = new Date();
  const scheduledDate = data.status === "SCHEDULED" && data.scheduledFor ? new Date(data.scheduledFor) : null;
  const publishedAt = data.status === "PUBLISHED" ? now : null;

  const created = await prisma.$transaction(async (tx) => {
    const article = await tx.article.create({
      data: {
        title: cleanTitle,
        slug: finalSlug,
        excerpt: cleanExcerpt,
        contentHtml: cleanHtml,
        contentJson: data.contentJson ?? null,
        coverImageUrl: safeCover,
        coverImageAlt: sanitizePlainText(data.coverImageAlt || "", 300),
        coverImageCaption: sanitizePlainText(data.coverImageCaption || "", 400),
        articleType: data.articleType,
        status: data.status,
        isFeatured: data.isFeatured,
        isBreaking: data.isBreaking,
        isEditorsPick: data.isEditorsPick,
        isAuthorColumn: data.isAuthorColumn,
        readingTimeMinutes: estimateReadingTimeMinutes(cleanHtml),
        seoTitle: sanitizePlainText(data.seoTitle || cleanTitle, 180),
        seoDescription: sanitizePlainText(data.seoDescription || cleanExcerpt, 320),
        ogImageUrl: safeOg,
        canonicalUrl: safeCanonical,
        sourcesJson: JSON.stringify(safeSources),
        relatedSlugsJson: JSON.stringify(data.relatedSlugs.map((s) => slugify(s)).filter(Boolean)),
        categoryId: data.categoryId,
        authorId: data.authorId,
        createdByUserId: auth.ctx.user.id,
        publishedAt,
        scheduledFor: scheduledDate,
      },
    });

    const seenTagSlugs = new Set<string>();
    for (const rawTag of data.tags) {
      const cleanTagName = sanitizePlainText(rawTag, 60);
      const tagSlug = slugify(cleanTagName);
      if (!cleanTagName || !tagSlug || seenTagSlugs.has(tagSlug)) continue;
      seenTagSlugs.add(tagSlug);
      const tag = await tx.tag.upsert({
        where: { slug: tagSlug },
        create: { name: cleanTagName, slug: tagSlug },
        update: {},
      });
      await tx.articleTag.create({
        data: { articleId: article.id, tagId: tag.id },
      });
    }

    await tx.articleRevision.create({
      data: {
        articleId: article.id,
        revisionNumber: 1,
        title: article.title,
        excerpt: article.excerpt,
        contentHtml: article.contentHtml,
        changeSummary: sanitizePlainText(data.changeSummary || "Yangi maqola yaratildi", 240),
        editedByUserId: auth.ctx.user.id,
      },
    });

    if (data.status === "SCHEDULED" && scheduledDate) {
      await tx.scheduledPublication.create({
        data: {
          articleId: article.id,
          publishAt: scheduledDate,
          status: "PENDING",
        },
      });
    }

    return article;
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "ARTICLE_CREATE",
    resourceType: "article",
    resourceId: created.id,
    details: { title: created.title, status: created.status },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ article: created }, { status: 201 });
}
