import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processDueScheduledPublications } from "@/lib/scheduler";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  await processDueScheduledPublications().catch(() => undefined);

  const [latestArticle, publishedCount, settings, latestCat] = await Promise.all([
    prisma.article.findFirst({
      where: { deletedAt: null, status: "PUBLISHED" },
      orderBy: { updatedAt: "desc" },
      select: { updatedAt: true },
    }),
    prisma.article.count({
      where: { deletedAt: null, status: "PUBLISHED" },
    }),
    prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { updatedAt: true, maintenanceMode: true, commentsEnabled: true },
    }),
    prisma.category.findFirst({
      where: { deletedAt: null },
      orderBy: { updatedAt: "desc" },
      select: { updatedAt: true },
    }),
  ]);

  const version = [
    publishedCount,
    latestArticle?.updatedAt?.getTime() || 0,
    settings?.updatedAt?.getTime() || 0,
    settings?.maintenanceMode ? 1 : 0,
    settings?.commentsEnabled ? 1 : 0,
    latestCat?.updatedAt?.getTime() || 0,
  ].join(":");

  return NextResponse.json({ version, publishedCount }, { headers: CORS_HEADERS });
}
