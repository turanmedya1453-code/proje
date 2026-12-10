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

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const article = await prisma.article.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: true,
      author: true,
      tags: { include: { tag: true } },
      revisions: {
        orderBy: { revisionNumber: "desc" },
        take: 25,
        include: {
          editedBy: { select: { fullName: true, username: true } },
        },
      },
    },
  });

  if (!article) {
    return NextResponse.json({ error: "Maqola topilmadi." }, { status: 404 });
  }

  const canEditAny = auth.ctx.permissions.has(PERMISSIONS.ARTICLES_EDIT_ANY);
  if (!canEditAny && article.createdByUserId !== auth.ctx.user.id) {
    return NextResponse.json({ error: "Ushbu maqolaga kirish ruxsati yo‘q." }, { status: 403 });
  }

  return NextResponse.json({ article });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, [PERMISSIONS.ARTICLES_EDIT_OWN, PERMISSIONS.ARTICLES_EDIT_ANY]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.article.findFirst({
    where: { id, deletedAt: null },
    include: {
      revisions: { orderBy: { revisionNumber: "desc" }, take: 1 },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Maqola topilmadi." }, { status: 404 });
  }

  const canEditAny = auth.ctx.permissions.has(PERMISSIONS.ARTICLES_EDIT_ANY);
  if (!canEditAny && existing.createdByUserId !== auth.ctx.user.id) {
    return NextResponse.json({ error: "Faqat o‘z maqolalaringizni tahrirlashingiz mumkin." }, { status: 403 });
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
  const statusChangingToPublish =
    (data.status === "PUBLISHED" || data.status === "SCHEDULED" || data.status === "UNPUBLISHED") &&
    data.status !== existing.status;

  if (statusChangingToPublish && !auth.ctx.permissions.has(PERMISSIONS.ARTICLES_PUBLISH)) {
    return NextResponse.json({ error: "Maqola nashr holatini o‘zgartirish huquqingiz yo‘q." }, { status: 403 });
  }

  if (data.status === "SCHEDULED" && (!data.scheduledFor || Number.isNaN(Date.parse(data.scheduledFor)))) {
    return NextResponse.json({ error: "Rejalashtirilgan sana noto‘g‘ri." }, { status: 400 });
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

  let finalSlug = existing.slug;
  if (data.slug && slugify(data.slug) && slugify(data.slug) !== existing.slug) {
    const candidate = slugify(data.slug);
    const collision = await prisma.article.findFirst({
      where: { slug: candidate, NOT: { id: existing.id } },
      select: { id: true },
    });
    if (!collision) {
      finalSlug = candidate;
    }
  }

  const safeCover = data.coverImageUrl && isSafeHttpOrRelativeUrl(data.coverImageUrl) ? data.coverImageUrl.trim() : null;
  const safeOg = data.ogImageUrl && isSafeHttpOrRelativeUrl(data.ogImageUrl) ? data.ogImageUrl.trim() : null;
  const safeCanonical = data.canonicalUrl && isSafeHttpOrRelativeUrl(data.canonicalUrl) ? data.canonicalUrl.trim() : null;
  const safeSources = data.sources
    .filter((s) => s.label && isSafeHttpOrRelativeUrl(s.url))
    .map((s) => ({ label: sanitizePlainText(s.label, 200), url: s.url.trim() }));

  const now = new Date();
  const scheduledDate = data.status === "SCHEDULED" && data.scheduledFor ? new Date(data.scheduledFor) : null;
  const publishedAt =
    data.status === "PUBLISHED" ? existing.publishedAt ?? now : data.status === "UNPUBLISHED" ? existing.publishedAt : null;

  const nextRevisionNumber = (existing.revisions[0]?.revisionNumber ?? 0) + 1;

  const updated = await prisma.$transaction(async (tx) => {
    const article = await tx.article.update({
      where: { id: existing.id },
      data: {
        title: cleanTitle,
        slug: finalSlug,
        excerpt: cleanExcerpt,
        contentHtml: cleanHtml,
        contentJson: data.contentJson ?? existing.contentJson,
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
        publishedAt,
        scheduledFor: scheduledDate,
      },
    });

    await tx.articleTag.deleteMany({ where: { articleId: existing.id } });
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
        revisionNumber: nextRevisionNumber,
        title: article.title,
        excerpt: article.excerpt,
        contentHtml: article.contentHtml,
        changeSummary: sanitizePlainText(data.changeSummary || `Tahrir #${nextRevisionNumber}`, 240),
        editedByUserId: auth.ctx.user.id,
      },
    });

    await tx.scheduledPublication.updateMany({
      where: { articleId: article.id, status: "PENDING" },
      data: { status: "CANCELLED" },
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
    action: "ARTICLE_UPDATE",
    resourceType: "article",
    resourceId: updated.id,
    details: { title: updated.title, status: updated.status, revision: nextRevisionNumber },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ article: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_DELETE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.article.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    return NextResponse.json({ error: "Maqola topilmadi." }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.article.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    }),
    prisma.scheduledPublication.updateMany({
      where: { articleId: id, status: "PENDING" },
      data: { status: "CANCELLED" },
    }),
  ]);

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "ARTICLE_DELETE",
    resourceType: "article",
    resourceId: id,
    details: { title: existing.title },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}
