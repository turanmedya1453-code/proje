import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { processDueScheduledPublications } from "@/lib/scheduler";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ARTICLES_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  await processDueScheduledPublications().catch(() => undefined);

  const [
    totalArticles,
    publishedArticles,
    draftArticles,
    scheduledArticles,
    viewsAgg,
    topArticles,
    recentComments,
    activeSubscribers,
    totalSubscribers,
    recentAudits,
    unreadContacts,
    categoryCounts,
    recentActivityArticles,
  ] = await Promise.all([
    prisma.article.count({ where: { deletedAt: null } }),
    prisma.article.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
    prisma.article.count({ where: { deletedAt: null, status: "DRAFT" } }),
    prisma.article.count({ where: { deletedAt: null, status: "SCHEDULED" } }),
    prisma.article.aggregate({
      where: { deletedAt: null },
      _sum: { viewCount: true },
    }),
    prisma.article.findMany({
      where: { deletedAt: null, status: "PUBLISHED" },
      orderBy: { viewCount: "desc" },
      take: 6,
      select: {
        id: true,
        title: true,
        slug: true,
        viewCount: true,
        articleType: true,
        publishedAt: true,
        category: { select: { name: true } },
      },
    }),
    prisma.comment.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        authorName: true,
        body: true,
        status: true,
        createdAt: true,
        article: { select: { title: true, slug: true } },
      },
    }),
    prisma.newsletterSubscriber.count({ where: { status: "ACTIVE" } }),
    prisma.newsletterSubscriber.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: { select: { fullName: true, username: true } },
      },
    }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.category.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        name: true,
        _count: {
          select: {
            articles: { where: { deletedAt: null, status: "PUBLISHED" } },
          },
        },
      },
    }),
    prisma.article.findMany({
      where: { deletedAt: null, status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 25,
      select: { publishedAt: true, viewCount: true, articleType: true },
    }),
  ]);

  const typeDistribution = {
    NEWS: 0,
    ANALYSIS: 0,
    OPINION: 0,
    SPONSORED: 0,
  };
  for (const a of recentActivityArticles) {
    if (a.articleType in typeDistribution) {
      typeDistribution[a.articleType as keyof typeof typeDistribution] += 1;
    }
  }

  return NextResponse.json({
    metrics: {
      totalArticles,
      publishedArticles,
      draftArticles,
      scheduledArticles,
      totalViews: viewsAgg._sum.viewCount ?? 0,
      activeSubscribers,
      totalSubscribers,
      unreadContacts,
    },
    topArticles,
    recentComments,
    recentAudits,
    categoryChart: categoryCounts.map((c) => ({
      name: c.name,
      count: c._count.articles,
    })),
    typeDistribution,
  });
}
