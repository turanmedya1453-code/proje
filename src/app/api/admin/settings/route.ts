import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { isSafeHttpOrRelativeUrl, sanitizePlainText } from "@/lib/security/sanitize";
import { siteSettingsSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import {
  mergeAdSenseIntoFeaturedJson,
  normalizePublisherId,
  parseAdSenseFromFeaturedJson,
} from "@/lib/adsense";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.SETTINGS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  const adsense = parseAdSenseFromFeaturedJson(settings?.featuredConfigJson);
  return NextResponse.json({ settings, adsense });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.SETTINGS_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Sozlamalar ma’lumotlari noto‘g‘ri." }, { status: 400 });
  }

  const d = parsed.data;
  // Validate JSON blocks
  try {
    JSON.parse(d.socialLinksJson);
    JSON.parse(d.breakingTickerJson);
    JSON.parse(d.featuredConfigJson);
    JSON.parse(d.footerContentJson);
  } catch {
    return NextResponse.json({ error: "JSON maydonlaridan biri noto‘g‘ri formatda." }, { status: 400 });
  }

  if (d.adsense?.publisherId && d.adsense.publisherId.trim() !== "" && !normalizePublisherId(d.adsense.publisherId)) {
    return NextResponse.json(
      { error: "AdSense Publisher ID formati noto‘g‘ri (masalan: ca-pub-1234567890123456)." },
      { status: 400 }
    );
  }

  const finalFeaturedConfigJson = d.adsense
    ? mergeAdSenseIntoFeaturedJson(d.featuredConfigJson, d.adsense)
    : d.featuredConfigJson;

  const updated = await prisma.siteSetting.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      siteName: sanitizePlainText(d.siteName, 120),
      siteTagline: sanitizePlainText(d.siteTagline, 240),
      siteDescription: sanitizePlainText(d.siteDescription, 1000),
      logoUrl: isSafeHttpOrRelativeUrl(d.logoUrl) ? d.logoUrl.trim() : "/brand/turan-logo.svg",
      faviconUrl: isSafeHttpOrRelativeUrl(d.faviconUrl) ? d.faviconUrl.trim() : "/brand/favicon.svg",
      contactEmail: d.contactEmail.toLowerCase(),
      contactPhone: sanitizePlainText(d.contactPhone, 60),
      contactAddress: sanitizePlainText(d.contactAddress, 300),
      socialLinksJson: d.socialLinksJson,
      breakingTickerJson: d.breakingTickerJson,
      featuredConfigJson: finalFeaturedConfigJson,
      footerContentJson: d.footerContentJson,
      seoDefaultTitle: sanitizePlainText(d.seoDefaultTitle, 180),
      seoDefaultDesc: sanitizePlainText(d.seoDefaultDesc, 320),
      analyticsId: sanitizePlainText(d.analyticsId, 80),
      commentsEnabled: d.commentsEnabled,
      maintenanceMode: d.maintenanceMode,
    },
    update: {
      siteName: sanitizePlainText(d.siteName, 120),
      siteTagline: sanitizePlainText(d.siteTagline, 240),
      siteDescription: sanitizePlainText(d.siteDescription, 1000),
      logoUrl: isSafeHttpOrRelativeUrl(d.logoUrl) ? d.logoUrl.trim() : "/brand/turan-logo.svg",
      faviconUrl: isSafeHttpOrRelativeUrl(d.faviconUrl) ? d.faviconUrl.trim() : "/brand/favicon.svg",
      contactEmail: d.contactEmail.toLowerCase(),
      contactPhone: sanitizePlainText(d.contactPhone, 60),
      contactAddress: sanitizePlainText(d.contactAddress, 300),
      socialLinksJson: d.socialLinksJson,
      breakingTickerJson: d.breakingTickerJson,
      featuredConfigJson: finalFeaturedConfigJson,
      footerContentJson: d.footerContentJson,
      seoDefaultTitle: sanitizePlainText(d.seoDefaultTitle, 180),
      seoDefaultDesc: sanitizePlainText(d.seoDefaultDesc, 320),
      analyticsId: sanitizePlainText(d.analyticsId, 80),
      commentsEnabled: d.commentsEnabled,
      maintenanceMode: d.maintenanceMode,
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "SETTINGS_UPDATE",
    resourceType: "settings",
    resourceId: "default",
    details: {
      maintenanceMode: updated.maintenanceMode,
      commentsEnabled: updated.commentsEnabled,
      adsenseEnabled: parseAdSenseFromFeaturedJson(updated.featuredConfigJson).enabled,
    },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  return NextResponse.json({
    settings: updated,
    adsense: parseAdSenseFromFeaturedJson(updated.featuredConfigJson),
  });
}
