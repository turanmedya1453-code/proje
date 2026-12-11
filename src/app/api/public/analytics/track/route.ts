import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "@/lib/security/crypto";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getUserAgent } from "@/lib/security/rate-limit";
import { sanitizePlainText } from "@/lib/security/sanitize";
import {
  extractArticleSlugFromPath,
  extractRealClientIp,
  isIgnoredTrackPath,
  normalizeTrackPath,
  parseUserAgent,
  resolveGeoLocation,
} from "@/lib/analytics/visitor";

export const VISITOR_COOKIE_NAME = "turan_vid";
export const ANALYTICS_OPTOUT_COOKIE = "turan_analytics_optout";

const trackPayloadSchema = z.discriminatedUnion("event", [
  z.object({
    event: z.literal("pageview"),
    sessionKey: z.string().trim().min(8).max(80),
    path: z.string().trim().min(1).max(400),
    pageTitle: z.string().trim().max(240).optional().default(""),
    referrer: z.string().trim().max(400).optional().default(""),
  }),
  z.object({
    event: z.literal("heartbeat"),
    sessionKey: z.string().trim().min(8).max(80),
    visitId: z.string().trim().min(6).max(60),
    pageViewId: z.string().trim().min(6).max(60),
    deltaSeconds: z.number().int().min(1).max(45),
  }),
]);

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ tracked: false }, { status: 403 });
  }

  // Respect KVKK / GDPR privacy opt-out & browser Do Not Track / Global Privacy Control
  const dnt = request.headers.get("dnt");
  const gpc = request.headers.get("sec-gpc");
  const optOut = request.cookies.get(ANALYTICS_OPTOUT_COOKIE)?.value;
  if (dnt === "1" || gpc === "1" || optOut === "1") {
    return NextResponse.json({ tracked: false, reason: "privacy_opt_out" });
  }

  const uaRaw = getUserAgent(request);
  const uaParsed = parseUserAgent(uaRaw);
  const reqHost = (request.headers.get("host") || "").toLowerCase();
  if (uaParsed.isBot || reqHost === "healthcheck.railway.app") {
    return NextResponse.json({ tracked: false, reason: "bot_excluded" });
  }

  const realIp = extractRealClientIp(request.headers);
  const rateKey = `analytics:track:${realIp || uaRaw.slice(0, 40)}`;
  const rl = await checkRateLimit(rateKey, 180, 60);
  if (!rl.allowed) {
    return NextResponse.json({ tracked: false, reason: "rate_limited" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = trackPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }

  const data = parsed.data;
  const now = new Date();

  if (data.event === "heartbeat") {
    const visit = await prisma.visitorVisit.findUnique({
      where: { id: data.visitId },
      select: { id: true, profileId: true, sessionKey: true },
    });
    if (!visit || visit.sessionKey !== data.sessionKey) {
      return NextResponse.json({ tracked: false }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.visitorVisit.update({
        where: { id: visit.id },
        data: {
          durationSeconds: { increment: data.deltaSeconds },
          lastActiveAt: now,
        },
      }),
      prisma.visitorProfile.update({
        where: { id: visit.profileId },
        data: {
          totalDurationSeconds: { increment: data.deltaSeconds },
          lastSeenAt: now,
        },
      }),
      prisma.visitorPageView.updateMany({
        where: { id: data.pageViewId, visitId: visit.id },
        data: {
          durationSeconds: { increment: data.deltaSeconds },
          lastPingAt: now,
        },
      }),
    ]);

    return NextResponse.json({ tracked: true });
  }

  const cleanPath = normalizeTrackPath(data.path);
  if (isIgnoredTrackPath(cleanPath)) {
    return NextResponse.json({ tracked: false, reason: "ignored_path" });
  }

  const cleanTitle = sanitizePlainText(data.pageTitle || "", 240) || null;
  const cleanReferrer = sanitizePlainText(data.referrer || "", 350) || null;
  const articleSlug = extractArticleSlugFromPath(cleanPath);
  const geo = await resolveGeoLocation(request.headers, realIp);

  let visitorKey = (request.cookies.get(VISITOR_COOKIE_NAME)?.value || "").trim();
  const isValidCookieKey = /^[a-f0-9]{24,64}$/i.test(visitorKey);
  let shouldSetVisitorCookie = false;
  if (!isValidCookieKey) {
    visitorKey = generateSecureToken(16);
    shouldSetVisitorCookie = true;
  }

  const existingVisit = await prisma.visitorVisit.findUnique({
    where: { sessionKey: data.sessionKey },
    select: { id: true, profileId: true },
  });

  let visitId: string;
  let pageViewId: string;

  if (existingVisit) {
    const [, pv] = await prisma.$transaction([
      prisma.visitorVisit.update({
        where: { id: existingVisit.id },
        data: {
          currentPath: cleanPath,
          currentTitle: cleanTitle,
          pageviewCount: { increment: 1 },
          lastActiveAt: now,
          ...(realIp ? { ipAddress: realIp } : {}),
          ...(geo.country ? { country: geo.country } : {}),
          ...(geo.countryCode ? { countryCode: geo.countryCode } : {}),
          ...(geo.region ? { region: geo.region } : {}),
          ...(geo.city ? { city: geo.city } : {}),
        },
      }),
      prisma.visitorPageView.create({
        data: {
          visitId: existingVisit.id,
          path: cleanPath,
          pageTitle: cleanTitle,
          articleSlug,
          viewedAt: now,
          lastPingAt: now,
        },
        select: { id: true },
      }),
      prisma.visitorProfile.update({
        where: { id: existingVisit.profileId },
        data: {
          lastSeenAt: now,
          lastDeviceType: uaParsed.deviceType,
          lastBrowser: uaParsed.browser,
          lastOs: uaParsed.os,
          ...(realIp ? { lastIp: realIp } : {}),
          ...(geo.country ? { lastCountry: geo.country } : {}),
          ...(geo.countryCode ? { lastCountryCode: geo.countryCode } : {}),
          ...(geo.region ? { lastRegion: geo.region } : {}),
          ...(geo.city ? { lastCity: geo.city } : {}),
        },
      }),
    ]);

    visitId = existingVisit.id;
    pageViewId = pv.id;
  } else {
    const existingProfile = await prisma.visitorProfile.findUnique({
      where: { visitorKey },
      select: { id: true },
    });

    const profile = existingProfile
      ? await prisma.visitorProfile.update({
          where: { id: existingProfile.id },
          data: {
            lastSeenAt: now,
            visitCount: { increment: 1 },
            lastDeviceType: uaParsed.deviceType,
            lastBrowser: uaParsed.browser,
            lastOs: uaParsed.os,
            ...(realIp ? { lastIp: realIp } : {}),
            ...(geo.country ? { lastCountry: geo.country } : {}),
            ...(geo.countryCode ? { lastCountryCode: geo.countryCode } : {}),
            ...(geo.region ? { lastRegion: geo.region } : {}),
            ...(geo.city ? { lastCity: geo.city } : {}),
          },
          select: { id: true },
        })
      : await prisma.visitorProfile.create({
          data: {
            visitorKey,
            firstSeenAt: now,
            lastSeenAt: now,
            visitCount: 1,
            lastIp: realIp,
            lastCountry: geo.country,
            lastCountryCode: geo.countryCode,
            lastRegion: geo.region,
            lastCity: geo.city,
            lastDeviceType: uaParsed.deviceType,
            lastBrowser: uaParsed.browser,
            lastOs: uaParsed.os,
          },
          select: { id: true },
        });

    const createdVisit = await prisma.visitorVisit.create({
      data: {
        profileId: profile.id,
        sessionKey: data.sessionKey,
        isReturning: Boolean(existingProfile),
        ipAddress: realIp,
        country: geo.country,
        countryCode: geo.countryCode,
        region: geo.region,
        city: geo.city,
        deviceType: uaParsed.deviceType,
        browser: uaParsed.browser,
        os: uaParsed.os,
        referrer: cleanReferrer,
        entryPath: cleanPath,
        currentPath: cleanPath,
        currentTitle: cleanTitle,
        pageviewCount: 1,
        startedAt: now,
        lastActiveAt: now,
        pageviews: {
          create: {
            path: cleanPath,
            pageTitle: cleanTitle,
            articleSlug,
            viewedAt: now,
            lastPingAt: now,
          },
        },
      },
      select: {
        id: true,
        pageviews: { select: { id: true }, take: 1 },
      },
    });

    visitId = createdVisit.id;
    pageViewId = createdVisit.pageviews[0]?.id || "";
  }

  const response = NextResponse.json({
    tracked: true,
    visitId,
    pageViewId,
  });

  if (shouldSetVisitorCookie) {
    const secure = process.env.ALLOW_INSECURE_LOCAL_COOKIES === "true"
      ? false
      : process.env.NODE_ENV === "production";
    response.cookies.set(VISITOR_COOKIE_NAME, visitorKey, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
    });
  }

  return response;
}
