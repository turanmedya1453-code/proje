import { prisma } from "@/lib/prisma";
import { processDueScheduledPublications } from "@/lib/scheduler";
import { parseAdSenseFromFeaturedJson } from "@/lib/adsense";

export async function getSiteConfiguration() {
  await processDueScheduledPublications().catch(() => undefined);

  const [settings, navCategories] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }).catch(() => null),
    prisma.category
      .findMany({
        where: { deletedAt: null, isActive: true, showInNav: true, parentId: null },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      })
      .catch(() => []),
  ]);

  const resolvedSettings = settings ?? {
    id: "default",
    siteName: "TURAN MEDYA",
    siteTagline: "Bağımsız Uluslararası Gazetecilik, Jeopolitik Analiz ve Entelektüel Platform",
    siteDescription: "Uluslararası dijital medya platformu",
    logoUrl: "/brand/turan-logo.svg",
    faviconUrl: "/brand/favicon.svg",
    contactEmail: "tahririyat@turanmedya.uz",
    contactPhone: "+998 71 200 45 90",
    contactAddress: "Toshkent shahri, Amir Temur shoh ko‘chasi, 108",
    socialLinksJson: "{}",
    breakingTickerJson: "[]",
    featuredConfigJson: "{}",
    footerContentJson: "{}",
    seoDefaultTitle: "TURAN MEDYA",
    seoDefaultDesc: "Uluslararası medya ve analizler",
    analyticsId: "",
    commentsEnabled: true,
    maintenanceMode: false,
    updatedAt: new Date(),
  };

  return {
    settings: resolvedSettings,
    adsense: parseAdSenseFromFeaturedJson(resolvedSettings.featuredConfigJson),
    navCategories,
  };
}

export const ARTICLE_CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImageUrl: true,
  coverImageAlt: true,
  articleType: true,
  isFeatured: true,
  isBreaking: true,
  isEditorsPick: true,
  isAuthorColumn: true,
  readingTimeMinutes: true,
  viewCount: true,
  publishedAt: true,
  category: {
    select: { id: true, name: true, slug: true },
  },
  author: {
    select: { id: true, name: true, slug: true, title: true, avatarUrl: true, isChiefAuthor: true },
  },
} as const;

export function formatUzDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
  ];
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}
