import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { maskIpAddress } from "@/lib/analytics/visitor";
import { sanitizePlainText } from "@/lib/security/sanitize";

const LIVE_WINDOW_MS = 3 * 60 * 1000; // Active within last 3 minutes

function parseDateParam(raw: string | null, endOfDay = false): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
  }
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.ANALYTICS_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.ctx.user.roleName !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Bu bölüme yalnızca yetkili ana yönetici erişebilir." },
      { status: 403 }
    );
  }

  const sp = request.nextUrl.searchParams;
  const now = new Date();
  const defaultFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const fromDate = parseDateParam(sp.get("from"), false) ?? defaultFrom;
  const toDate = parseDateParam(sp.get("to"), true) ?? now;
  const device = sp.get("device") || "ALL";
  const country = sp.get("country") || "ALL";
  const visitorType = sp.get("visitorType") || "ALL";
  const liveOnly = sp.get("liveOnly") === "true";
  const maskIp = sp.get("maskIp") === "true";
  const q = sanitizePlainText(sp.get("q") || "", 120).toLowerCase();
  const limit = Math.min(200, Math.max(10, Number(sp.get("limit") || 80) || 80));

  const liveThreshold = new Date(now.getTime() - LIVE_WINDOW_MS);

  const where: Record<string, unknown> = {
    startedAt: {
      gte: fromDate,
      lte: toDate,
    },
  };

  if (liveOnly) {
    where.lastActiveAt = { gte: liveThreshold };
  }
  if (device !== "ALL") {
    where.deviceType = device;
  }
  if (country === "UNKNOWN") {
    where.country = null;
  } else if (country !== "ALL") {
    where.country = country;
  }
  if (visitorType === "new") {
    where.isReturning = false;
  } else if (visitorType === "returning") {
    where.isReturning = true;
  }

  const [rawVisits, liveVisitsRaw, distinctCountriesRaw] = await Promise.all([
    prisma.visitorVisit.findMany({
      where,
      orderBy: { lastActiveAt: "desc" },
      take: 1500, // bounded analytical window
      include: {
        profile: {
          select: {
            id: true,
            visitCount: true,
            firstSeenAt: true,
            totalDurationSeconds: true,
          },
        },
        pageviews: {
          orderBy: { viewedAt: "desc" },
          select: {
            id: true,
            path: true,
            pageTitle: true,
            articleSlug: true,
            durationSeconds: true,
            viewedAt: true,
          },
        },
      },
    }),
    prisma.visitorVisit.findMany({
      where: { lastActiveAt: { gte: liveThreshold } },
      orderBy: { lastActiveAt: "desc" },
      take: 30,
      include: {
        profile: {
          select: { id: true, visitCount: true },
        },
      },
    }),
    prisma.visitorVisit.findMany({
      where: { country: { not: null } },
      distinct: ["country"],
      select: { country: true, countryCode: true },
      orderBy: { country: "asc" },
    }),
  ]);

  // Apply text search safely in-memory across IP, location, path, article slug, browser, OS
  const filteredVisits = q
    ? rawVisits.filter((v) => {
        const fields = [
          v.ipAddress,
          v.country,
          v.countryCode,
          v.region,
          v.city,
          v.deviceType,
          v.browser,
          v.os,
          v.entryPath,
          v.currentPath,
          v.currentTitle,
          ...v.pageviews.map((p) => p.path),
          ...v.pageviews.map((p) => p.pageTitle),
          ...v.pageviews.map((p) => p.articleSlug),
        ];
        return fields.some((f) => (f || "").toLowerCase().includes(q));
      })
    : rawVisits;

  const uniqueProfileIds = new Set<string>();
  let returningVisits = 0;
  let newVisits = 0;
  let totalPageviews = 0;
  let totalDuration = 0;

  const deviceMap = new Map<string, number>();
  const browserMap = new Map<string, number>();
  const osMap = new Map<string, number>();
  const countryMap = new Map<string, { country: string | null; countryCode: string | null; count: number }>();
  const cityMap = new Map<string, { city: string; country: string | null; count: number }>();
  const pageMap = new Map<
    string,
    { path: string; pageTitle: string | null; articleSlug: string | null; views: number; durationSeconds: number }
  >();

  const rangeMs = Math.max(1, toDate.getTime() - fromDate.getTime());
  const useHourlyBuckets = rangeMs <= 48 * 60 * 60 * 1000;
  const timelineMap = new Map<string, { label: string; visits: number; uniqueSet: Set<string>; pageviews: number }>();

  for (const v of filteredVisits) {
    uniqueProfileIds.add(v.profileId);
    if (v.isReturning) returningVisits++;
    else newVisits++;
    totalPageviews += v.pageviewCount;
    totalDuration += v.durationSeconds;

    deviceMap.set(v.deviceType, (deviceMap.get(v.deviceType) || 0) + 1);
    browserMap.set(v.browser, (browserMap.get(v.browser) || 0) + 1);
    osMap.set(v.os, (osMap.get(v.os) || 0) + 1);

    const cKey = v.country || "__NONE__";
    const existingC = countryMap.get(cKey);
    if (existingC) existingC.count++;
    else countryMap.set(cKey, { country: v.country, countryCode: v.countryCode, count: 1 });

    if (v.city) {
      const cityKey = `${v.city}|${v.country || ""}`;
      const existingCity = cityMap.get(cityKey);
      if (existingCity) existingCity.count++;
      else cityMap.set(cityKey, { city: v.city, country: v.country, count: 1 });
    }

    const iso = v.startedAt.toISOString();
    const bucketKey = useHourlyBuckets ? `${iso.slice(5, 10)} ${iso.slice(11, 13)}:00` : iso.slice(0, 10);
    let bucket = timelineMap.get(bucketKey);
    if (!bucket) {
      bucket = { label: bucketKey, visits: 0, uniqueSet: new Set(), pageviews: 0 };
      timelineMap.set(bucketKey, bucket);
    }
    bucket.visits++;
    bucket.uniqueSet.add(v.profileId);
    bucket.pageviews += v.pageviewCount;

    for (const pv of v.pageviews) {
      const existingPage = pageMap.get(pv.path);
      if (existingPage) {
        existingPage.views++;
        existingPage.durationSeconds += pv.durationSeconds;
        if (!existingPage.pageTitle && pv.pageTitle) existingPage.pageTitle = pv.pageTitle;
      } else {
        pageMap.set(pv.path, {
          path: pv.path,
          pageTitle: pv.pageTitle,
          articleSlug: pv.articleSlug,
          views: 1,
          durationSeconds: pv.durationSeconds,
        });
      }
    }
  }

  const sortCounts = (map: Map<string, number>) =>
    Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

  const timelineChart = Array.from(timelineMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, val]) => ({
      label: val.label,
      visits: val.visits,
      uniqueVisitors: val.uniqueSet.size,
      pageviews: val.pageviews,
    }));

  const topPages = Array.from(pageMap.values())
    .sort((a, b) => b.views - a.views)
    .slice(0, 15)
    .map((p) => ({
      path: p.path,
      pageTitle: p.pageTitle,
      articleSlug: p.articleSlug,
      views: p.views,
      avgDurationSeconds: p.views > 0 ? Math.round(p.durationSeconds / p.views) : 0,
    }));

  const countries = Array.from(countryMap.values()).sort((a, b) => b.count - a.count);
  const cities = Array.from(cityMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const formatIp = (ip: string | null) => (maskIp ? maskIpAddress(ip) : ip);

  const visits = filteredVisits.slice(0, limit).map((v) => ({
    id: v.id,
    profileId: v.profileId,
    totalProfileVisits: v.profile.visitCount,
    firstSeenAt: v.profile.firstSeenAt.toISOString(),
    isReturning: v.isReturning,
    isLive: v.lastActiveAt >= liveThreshold,
    ipAddress: formatIp(v.ipAddress),
    ipAnonymized: v.ipAnonymized,
    country: v.country,
    countryCode: v.countryCode,
    region: v.region,
    city: v.city,
    deviceType: v.deviceType,
    browser: v.browser,
    os: v.os,
    referrer: v.referrer,
    entryPath: v.entryPath,
    currentPath: v.currentPath,
    currentTitle: v.currentTitle,
    durationSeconds: v.durationSeconds,
    pageviewCount: v.pageviewCount,
    startedAt: v.startedAt.toISOString(),
    lastActiveAt: v.lastActiveAt.toISOString(),
    pageviews: v.pageviews.map((p) => ({
      id: p.id,
      path: p.path,
      pageTitle: p.pageTitle,
      articleSlug: p.articleSlug,
      durationSeconds: p.durationSeconds,
      viewedAt: p.viewedAt.toISOString(),
    })),
  }));

  const liveVisitors = liveVisitsRaw.map((v) => ({
    id: v.id,
    ipAddress: formatIp(v.ipAddress),
    country: v.country,
    countryCode: v.countryCode,
    region: v.region,
    city: v.city,
    deviceType: v.deviceType,
    browser: v.browser,
    os: v.os,
    currentPath: v.currentPath,
    currentTitle: v.currentTitle,
    durationSeconds: v.durationSeconds,
    pageviewCount: v.pageviewCount,
    isReturning: v.isReturning,
    totalProfileVisits: v.profile.visitCount,
    lastActiveAt: v.lastActiveAt.toISOString(),
  }));

  return NextResponse.json({
    summary: {
      totalVisits: filteredVisits.length,
      uniqueVisitors: uniqueProfileIds.size,
      returningVisits,
      newVisits,
      totalPageviews,
      avgDurationSeconds:
        filteredVisits.length > 0 ? Math.round(totalDuration / filteredVisits.length) : 0,
      activeNowCount: liveVisitsRaw.length,
    },
    liveVisitors,
    timelineChart,
    breakdowns: {
      devices: sortCounts(deviceMap),
      browsers: sortCounts(browserMap),
      operatingSystems: sortCounts(osMap),
      countries,
      cities,
      topPages,
    },
    visits,
    filterOptions: {
      countries: distinctCountriesRaw
        .map((c) => c.country)
        .filter((c): c is string => Boolean(c)),
    },
  });
}
