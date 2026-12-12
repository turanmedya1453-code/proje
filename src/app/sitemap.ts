import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const [articles, categories, authors] = await Promise.all([
    prisma.article.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { slug: true, updatedAt: true },
    }),
    prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      select: { slug: true, updatedAt: true },
    }),
    prisma.author.findMany({
      where: { isActive: true, deletedAt: null },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const staticRoutes = [
    "",
    "/muallif-qalamidan",
    "/qidiruv",
    "/biz-haqimizda",
    "/aloqa",
    "/maxfiylik-siyosati",
    "/cookie-siyosati",
    "/foydalanish-shartlari",
    "/tahririyat-tamoyillari",
    "/xatolarni-tuzatish-siyosati",
    "/javobgarlikdan-voz-kechish",
    "/oyunlar",
    "/oyunlar/1453-fetih-yolunda",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${baseUrl}/maqola/${a.slug}`,
    lastModified: a.updatedAt,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${baseUrl}/kategoriya/${c.slug}`,
    lastModified: c.updatedAt,
  }));

  const authorRoutes = authors.map((au) => ({
    url: `${baseUrl}/muallif/${au.slug}`,
    lastModified: au.updatedAt,
  }));

  return [...staticRoutes, ...articleRoutes, ...categoryRoutes, ...authorRoutes];
}
