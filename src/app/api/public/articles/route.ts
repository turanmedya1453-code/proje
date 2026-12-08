import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { processDueScheduledPublications } from "@/lib/scheduler";

export const dynamic = "force-dynamic";

const PUBLIC_API_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: PUBLIC_API_HEADERS });
}

export async function GET(request: NextRequest) {
  await processDueScheduledPublications().catch(() => undefined);

  const { searchParams } = request.nextUrl;
  const q = sanitizePlainText(searchParams.get("q") || "", 120);
  const category = sanitizePlainText(searchParams.get("category") || "", 80);
  const tag = sanitizePlainText(searchParams.get("tag") || "", 80);
  const author = sanitizePlainText(searchParams.get("author") || "", 80);
  const type = sanitizePlainText(searchParams.get("type") || "", 20).toUpperCase();
  const fromDate = searchParams.get("from");
  const toDate = searchParams.get("to");
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12) || 12));

  const where: Record<string, unknown> = {
    status: "PUBLISHED",
    deletedAt: null,
  };

  if (type && ["NEWS", "ANALYSIS", "OPINION", "SPONSORED"].includes(type)) {
    where.articleType = type;
  }

  if (category) {
    where.category = {
      OR: [{ slug: category }, { parent: { slug: category } }],
    };
  }

  if (author) {
    where.author = { slug: author };
  }

  if (tag) {
    where.tags = { some: { tag: { slug: tag } } };
  }

  if (fromDate || toDate) {
    const publishedAt: Record<string, Date> = {};
    if (fromDate && !Number.isNaN(Date.parse(fromDate))) {
      publishedAt.gte = new Date(fromDate);
    }
    if (toDate && !Number.isNaN(Date.parse(toDate))) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      publishedAt.lte = end;
    }
    if (Object.keys(publishedAt).length > 0) {
      where.publishedAt = publishedAt;
    }
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { excerpt: { contains: q } },
      { contentHtml: { contains: q } },
      { author: { name: { contains: q } } },
      { category: { name: { contains: q } } },
      { tags: { some: { tag: { name: { contains: q } } } } },
    ];
  }

  const [total, articles, categories] = await Promise.all([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImageUrl: true,
        coverImageAlt: true,
        articleType: true,
        isFeatured: true,
        isAuthorColumn: true,
        isEditorsPick: true,
        readingTimeMinutes: true,
        viewCount: true,
        publishedAt: true,
        category: { select: { name: true, slug: true } },
        author: { select: { name: true, slug: true, title: true, avatarUrl: true, isChiefAuthor: true } },
        tags: { select: { tag: { select: { name: true, slug: true } } } },
      },
    }),
    prisma.category.findMany({
      where: { deletedAt: null, isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return NextResponse.json(
    {
      items: articles,
      categories,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    },
    {
      headers: PUBLIC_API_HEADERS,
    }
  );
}
