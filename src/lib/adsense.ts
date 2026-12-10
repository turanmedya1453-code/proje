export interface AdSenseConfig {
  enabled: boolean;
  publisherId: string; // canonical ca-pub-XXXXXXXXXXXXXXXX or ""
  autoAdsEnabled: boolean;
  homeBannerSlot: string;
  articleInlineSlot: string;
  articleFooterSlot: string;
}

const PUB_ID_REGEX = /^(?:ca-)?pub-(\d{10,20})$/i;
const SLOT_ID_REGEX = /^\d{6,20}$/;

/**
 * Normalizes and validates a Google AdSense publisher ID (ca-pub-... or pub-...).
 * Returns empty string if invalid so untrusted input can never inject script attributes.
 */
export function normalizePublisherId(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  const match = PUB_ID_REGEX.exec(trimmed);
  if (!match) return "";
  return `ca-pub-${match[1]}`;
}

/**
 * Extracts the bare `pub-XXXXXXXXXXXXXXXX` account ID required by ads.txt.
 */
export function extractAdsTxtPublisherId(raw?: string | null): string {
  const canonical = normalizePublisherId(raw);
  if (!canonical) return "";
  return canonical.slice(3); // strips "ca-"
}

/**
 * Validates numeric Google AdSense ad-slot IDs.
 */
export function normalizeAdSlotId(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  return SLOT_ID_REGEX.test(trimmed) ? trimmed : "";
}

export function sanitizeAdSenseConfig(input: Partial<AdSenseConfig> | null | undefined): AdSenseConfig {
  const envPub = normalizePublisherId(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
  const publisherId = normalizePublisherId(input?.publisherId) || envPub;
  return {
    enabled: Boolean(input?.enabled),
    publisherId,
    autoAdsEnabled: input?.autoAdsEnabled !== undefined ? Boolean(input.autoAdsEnabled) : true,
    homeBannerSlot: normalizeAdSlotId(input?.homeBannerSlot),
    articleInlineSlot: normalizeAdSlotId(input?.articleInlineSlot),
    articleFooterSlot: normalizeAdSlotId(input?.articleFooterSlot),
  };
}

/**
 * Reads AdSense configuration safely from SiteSetting.featuredConfigJson with env fallback.
 */
export function parseAdSenseFromFeaturedJson(featuredConfigJson?: string | null): AdSenseConfig {
  try {
    const parsed = JSON.parse(featuredConfigJson || "{}");
    if (parsed && typeof parsed === "object" && "adsense" in parsed) {
      return sanitizeAdSenseConfig(parsed.adsense as Partial<AdSenseConfig>);
    }
  } catch {
    // ignore malformed JSON
  }
  return sanitizeAdSenseConfig({});
}

/**
 * Merges updated AdSense settings into SiteSetting.featuredConfigJson without clobbering other keys.
 */
export function mergeAdSenseIntoFeaturedJson(
  existingJson: string | null | undefined,
  adsenseInput: Partial<AdSenseConfig>
): string {
  let base: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(existingJson || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      base = parsed as Record<string, unknown>;
    }
  } catch {
    base = {};
  }

  const sanitized = sanitizeAdSenseConfig({
    enabled: adsenseInput.enabled,
    publisherId: adsenseInput.publisherId,
    autoAdsEnabled: adsenseInput.autoAdsEnabled,
    homeBannerSlot: adsenseInput.homeBannerSlot,
    articleInlineSlot: adsenseInput.articleInlineSlot,
    articleFooterSlot: adsenseInput.articleFooterSlot,
  });

  // Preserve explicitly cleared publisherId in DB even if env fallback exists during save
  const explicitPub = normalizePublisherId(adsenseInput.publisherId);
  base.adsense = {
    ...sanitized,
    publisherId: explicitPub,
  };

  return JSON.stringify(base, null, 2);
}

/**
 * Builds IAB-standard ads.txt body for Google AdSense verification.
 */
export function buildAdsTxtContent(publisherId?: string | null): string {
  const pub = extractAdsTxtPublisherId(publisherId);
  if (!pub) {
    return "# TURAN MEDYA ads.txt\n# AdSense Publisher ID is not configured yet.\n";
  }
  return `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`;
}
