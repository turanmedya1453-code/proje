import net from "node:net";

export const VISITOR_COOKIE_NAME = "turan_vid";
export const ANALYTICS_OPTOUT_COOKIE = "turan_analytics_optout";

export type DeviceType = "mobile" | "tablet" | "desktop" | "unknown";

export interface ParsedUserAgent {
  deviceType: DeviceType;
  browser: string;
  os: string;
  isBot: boolean;
}

export interface GeoLocationInfo {
  country: string | null;
  countryCode: string | null;
  region: string | null;
  city: string | null;
}

const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const GEO_CACHE_MAX = 2000;
const geoCache = new Map<string, { value: GeoLocationInfo; expiresAt: number }>();

function normalizeIpCandidate(raw: string): string | null {
  let candidate = raw.trim().replace(/^\[|\]$/g, "");
  if (candidate.startsWith("::ffff:")) {
    const mapped = candidate.slice(7);
    if (net.isIPv4(mapped)) candidate = mapped;
  }
  return net.isIP(candidate) ? candidate.slice(0, 64) : null;
}

/**
 * Extracts the real client IP from trusted reverse proxy / CDN headers.
 * Strictly returns null if no valid IP header is present (never guesses).
 */
export function extractRealClientIp(headers: Headers): string | null {
  const singleHeaders = ["cf-connecting-ip", "true-client-ip", "x-real-ip"];
  for (const name of singleHeaders) {
    const val = headers.get(name);
    if (val) {
      const normalized = normalizeIpCandidate(val);
      if (normalized) return normalized;
    }
  }

  const xff = headers.get("x-forwarded-for");
  if (xff) {
    for (const part of xff.split(",")) {
      const normalized = normalizeIpCandidate(part);
      if (normalized) return normalized;
    }
  }

  return null;
}

export function isPublicIp(ip: string | null | undefined): boolean {
  if (!ip) return false;
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map((n) => Number(n));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return false;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a >= 224) return false;
    return true;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return false;
    if (lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd")) return false;
    return true;
  }
  return false;
}

/**
 * Masks an IP address for KVKK-compliant viewing (keeps network prefix only).
 */
export function maskIpAddress(ip: string | null | undefined): string | null {
  if (!ip) return null;
  if (net.isIPv4(ip)) {
    const parts = ip.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.*.*`;
    }
  }
  if (net.isIPv6(ip)) {
    const parts = ip.split(":");
    return `${parts.slice(0, 3).join(":")}::*`;
  }
  return null;
}

export function parseUserAgent(uaRaw?: string | null): ParsedUserAgent {
  const ua = (uaRaw || "").trim();
  if (!ua) {
    return {
      deviceType: "unknown",
      browser: "Bilinmiyor",
      os: "Bilinmiyor",
      isBot: false,
    };
  }

  const lower = ua.toLowerCase();
  const isBot =
    /bot|crawl|spider|slurp|mediapartners-google|google-inspectiontool|lighthouse|pagespeed|curl\/|wget\/|python-requests|go-http-client|headlesschrome|phantomjs|pingdom|uptimerobot/i.test(
      ua
    );

  let deviceType: DeviceType = "unknown";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = "tablet";
  } else if (
    /mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini|iemobile/i.test(ua)
  ) {
    deviceType = "mobile";
  } else if (/windows|macintosh|mac os x|linux|x11|cros/i.test(ua)) {
    deviceType = "desktop";
  }

  let browser = "Diğer";
  if (lower.includes("edg/")) browser = "Microsoft Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("yabrowser")) browser = "Yandex Browser";
  else if (lower.includes("samsungbrowser")) browser = "Samsung Internet";
  else if (lower.includes("firefox/") || lower.includes("fxios/")) browser = "Firefox";
  else if (lower.includes("chrome/") || lower.includes("crios/")) browser = "Chrome";
  else if (lower.includes("safari/")) browser = "Safari";

  let os = "Bilinmiyor";
  if (/windows nt/i.test(ua)) os = "Windows";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/cros/i.test(ua)) os = "ChromeOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return { deviceType, browser, os, isBot };
}

function cleanGeoHeader(raw: string | null): string | null {
  if (!raw) return null;
  let val = raw.trim();
  try {
    if (val.includes("%")) val = decodeURIComponent(val);
  } catch {
    // keep raw trimmed value if malformed encoding
  }
  if (!val || val === "XX" || val === "T1" || val.toLowerCase() === "unknown") return null;
  return val.slice(0, 120);
}

function countryNameFromCode(code: string | null): string | null {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return null;
  try {
    const dn = new Intl.DisplayNames(["tr"], { type: "region" });
    return dn.of(code.toUpperCase()) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/**
 * Resolves country, region, and city strictly from verified CDN/proxy headers
 * or a bounded real GeoIP lookup for public IPs. Never guesses missing fields.
 */
export async function resolveGeoLocation(
  headers: Headers,
  ip: string | null
): Promise<GeoLocationInfo> {
  const headerCode = cleanGeoHeader(
    headers.get("cf-ipcountry") ||
      headers.get("x-vercel-ip-country") ||
      headers.get("x-country-code")
  );
  const countryCode = headerCode && /^[A-Za-z]{2}$/.test(headerCode) ? headerCode.toUpperCase() : null;
  const headerCountry =
    cleanGeoHeader(headers.get("x-geo-country")) || countryNameFromCode(countryCode);
  const headerRegion = cleanGeoHeader(
    headers.get("cf-region") ||
      headers.get("x-vercel-ip-country-region") ||
      headers.get("x-geo-region")
  );
  const headerCity = cleanGeoHeader(
    headers.get("cf-ipcity") ||
      headers.get("x-vercel-ip-city") ||
      headers.get("x-geo-city")
  );

  const fromHeaders: GeoLocationInfo = {
    country: headerCountry,
    countryCode,
    region: headerRegion,
    city: headerCity,
  };

  if (fromHeaders.country && fromHeaders.region && fromHeaders.city) {
    return fromHeaders;
  }

  if (!ip || !isPublicIp(ip)) {
    return fromHeaders;
  }

  const cached = geoCache.get(ip);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      country: fromHeaders.country || cached.value.country,
      countryCode: fromHeaders.countryCode || cached.value.countryCode,
      region: fromHeaders.region || cached.value.region,
      city: fromHeaders.city || cached.value.city,
    };
  }

  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code,region,city`,
      { signal: AbortSignal.timeout(1500), cache: "no-store" }
    );
    if (!res.ok) return fromHeaders;
    const data = (await res.json()) as {
      success?: boolean;
      country?: string;
      country_code?: string;
      region?: string;
      city?: string;
    };
    if (!data?.success) return fromHeaders;

    const lookedUp: GeoLocationInfo = {
      country:
        fromHeaders.country ||
        (data.country_code ? countryNameFromCode(data.country_code) : null) ||
        cleanGeoHeader(data.country || null),
      countryCode:
        fromHeaders.countryCode ||
        (data.country_code && /^[A-Za-z]{2}$/.test(data.country_code)
          ? data.country_code.toUpperCase()
          : null),
      region: fromHeaders.region || cleanGeoHeader(data.region || null),
      city: fromHeaders.city || cleanGeoHeader(data.city || null),
    };

    if (geoCache.size >= GEO_CACHE_MAX) {
      const oldestKey = geoCache.keys().next().value;
      if (oldestKey) geoCache.delete(oldestKey);
    }
    geoCache.set(ip, { value: lookedUp, expiresAt: Date.now() + GEO_CACHE_TTL_MS });
    return lookedUp;
  } catch {
    return fromHeaders;
  }
}

export function extractArticleSlugFromPath(pathname: string): string | null {
  const match = /^\/maqola\/([a-zA-Z0-9_-]{2,200})$/.exec(pathname.trim());
  return match ? match[1] : null;
}

export function normalizeTrackPath(raw: string): string {
  const trimmed = (raw || "/").trim().split("?")[0].split("#")[0];
  if (!trimmed.startsWith("/")) return "/";
  return trimmed.slice(0, 300) || "/";
}

export function isIgnoredTrackPath(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/tm-sec-") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/")
  );
}
