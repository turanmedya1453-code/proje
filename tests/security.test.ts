import { describe, expect, it } from "vitest";
import * as OTPAuth from "otpauth";
import {
  isPrivateOrMetadataHost,
  isSafeHttpOrRelativeUrl,
  isSafeRedirectPath,
  sanitizeArticleHtml,
  sanitizePlainText,
  validateExternalHttpsUrl,
} from "../src/lib/security/sanitize";
import { decryptSecret, encryptSecret, hashPassword, verifyPassword } from "../src/lib/security/crypto";
import { buildCsrfToken, verifyCsrfToken } from "../src/lib/security/csrf";
import { verifyTotpCode } from "../src/lib/security/mfa";
import {
  detectFileSignature,
  scanBufferForThreats,
  validateOriginalFilename,
} from "../src/lib/security/upload";
import {
  buildAdsTxtContent,
  mergeAdSenseIntoFeaturedJson,
  normalizeAdSlotId,
  normalizePublisherId,
  parseAdSenseFromFeaturedJson,
} from "../src/lib/adsense";
import { buildSecurityHeaders } from "../src/lib/security/headers";
import { normalizeLang } from "../src/lib/i18n";
import { articleInputSchema, formatZodIssue } from "../src/lib/validation/schemas";
import {
  extractArticleSlugFromPath,
  extractRealClientIp,
  isIgnoredTrackPath,
  isPublicIp,
  maskIpAddress,
  parseUserAgent,
  resolveGeoLocation,
} from "../src/lib/analytics/visitor";
import {
  isAuthorizedTelegramUser,
  parseTelegramNewsText,
} from "../src/lib/telegram/parser";
import {
  evaluateChapterScore,
  FETIH_CHAPTER_1,
} from "../src/lib/games/fetih-1453";

describe("TURAN MEDYA Cybersecurity Unit Suite", () => {
  it("neutralizes XSS, script tags, event handlers, javascript:/data: URLs, and SVG payloads", () => {
    const dirty = [
      "<h2>Tahlil</h2>",
      '<p onclick="alert(1)">Matn <script>fetch("https://evil.test")</script></p>',
      '<img src="javascript:alert(2)" onerror="alert(3)" />',
      '<img src="data:image/svg+xml,<svg onload=alert(4)></svg>" />',
      '<a href="javascript:alert(5)">Bad Link</a>',
      '<a href="https://turanmedya.uz/maqola/test">Good Link</a>',
      '<iframe src="https://evil.example/phish"></iframe>',
      '<iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"></iframe>',
    ].join("\n");
    const clean = sanitizeArticleHtml(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("data:image/svg+xml");
    expect(clean).not.toContain("evil.example");
    expect(clean).toContain("https://turanmedya.uz/maqola/test");
    expect(clean).toContain('rel="noopener noreferrer nofollow"');
    expect(clean).toContain("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  });

  it("strips all HTML from plain-text inputs", () => {
    const clean = sanitizePlainText('<b onmouseover="x()">Sarlavha</b><script>1</script>');
    expect(clean).toBe("Sarlavha");
  });

  it("blocks open redirects and SSRF metadata/private hosts", () => {
    expect(isSafeRedirectPath("//evil.com")).toBe("/admin");
    expect(isSafeRedirectPath("https://evil.com")).toBe("/admin");
    expect(isSafeRedirectPath("/admin/articles")).toBe("/admin/articles");
    expect(isSafeHttpOrRelativeUrl("javascript:alert(1)")).toBe(false);
    expect(isPrivateOrMetadataHost("169.254.169.254")).toBe(true);
    expect(isPrivateOrMetadataHost("127.0.0.1")).toBe(true);
    expect(isPrivateOrMetadataHost("10.0.0.5")).toBe(true);
    expect(validateExternalHttpsUrl("http://169.254.169.254/latest")).toBeNull();
    expect(validateExternalHttpsUrl("https://example.org/data")).not.toBeNull();
  });

  it("hashes and verifies passwords with Argon2id", async () => {
    const hash = await hashPassword("Turan!Strong2026");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(hash, "Turan!Strong2026")).toBe(true);
    expect(await verifyPassword(hash, "WrongPassword")).toBe(false);
  });

  it("encrypts MFA secrets with AES-256-GCM and validates TOTP codes", () => {
    const secret = new OTPAuth.Secret({ size: 20 });
    const encrypted = encryptSecret(secret.base32);
    expect(decryptSecret(encrypted)).toBe(secret.base32);

    const totp = new OTPAuth.TOTP({
      issuer: "TURAN MEDYA",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret,
    });
    expect(verifyTotpCode(encrypted, totp.generate())).toBe(true);
    expect(verifyTotpCode(encrypted, "000000")).toBe(false);
  });

  it("verifies session-bound HMAC CSRF tokens", () => {
    const token = buildCsrfToken("sess_1", "secret_abc");
    expect(verifyCsrfToken(token, "sess_1", "secret_abc")).toBe(true);
    expect(verifyCsrfToken(token, "sess_2", "secret_abc")).toBe(false);
    expect(verifyCsrfToken("tampered", "sess_1", "secret_abc")).toBe(false);
  });

  it("enforces file upload extension allowlist, magic bytes, and polyglot threat scan", () => {
    expect(validateOriginalFilename("photo.jpg")).toBe(true);
    expect(validateOriginalFilename("vector.svg")).toBe(false);
    expect(validateOriginalFilename("../../etc/passwd.png")).toBe(false);
    expect(validateOriginalFilename("shell.php")).toBe(false);

    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
    expect(detectFileSignature(validPng)?.mimeType).toBe("image/png");
    expect(scanBufferForThreats(validPng).clean).toBe(true);

    const fakeImg = Buffer.from("<" + "?php echo 1; ?" + ">");
    expect(detectFileSignature(fakeImg)).toBeNull();
    expect(scanBufferForThreats(fakeImg).clean).toBe(false);

    const exeBuf = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00]);
    expect(scanBufferForThreats(exeBuf).clean).toBe(false);
  });

  it("validates AdSense IDs, builds ads.txt, and safely merges featuredConfigJson", () => {
    expect(normalizePublisherId("pub-1234567890123456")).toBe("ca-pub-1234567890123456");
    expect(normalizePublisherId("ca-pub-1234567890123456")).toBe("ca-pub-1234567890123456");
    expect(normalizePublisherId('ca-pub-123" onload="alert(1)')).toBe("");
    expect(normalizeAdSlotId("9876543210")).toBe("9876543210");
    expect(normalizeAdSlotId("abc<script>")).toBe("");

    expect(buildAdsTxtContent("ca-pub-1234567890123456")).toBe(
      "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n"
    );

    const merged = mergeAdSenseIntoFeaturedJson('{"heroMode":"editorial"}', {
      enabled: true,
      publisherId: "pub-1234567890123456",
      autoAdsEnabled: true,
      homeBannerSlot: "1122334455",
      articleInlineSlot: "bad",
      articleFooterSlot: "9988776655",
    });
    const parsedBack = parseAdSenseFromFeaturedJson(merged);
    expect(parsedBack.enabled).toBe(true);
    expect(parsedBack.publisherId).toBe("ca-pub-1234567890123456");
    expect(parsedBack.homeBannerSlot).toBe("1122334455");
    expect(parsedBack.articleInlineSlot).toBe("");
    expect(JSON.parse(merged).heroMode).toBe("editorial");
  });

  it("allows AdSense origins in CSP while preserving anti-XSS policies and Turkish default locale", () => {
    const hdrs = buildSecurityHeaders(true);
    expect(hdrs["Content-Security-Policy"]).toContain("https://pagead2.googlesyndication.com");
    expect(hdrs["Content-Security-Policy"]).toContain("https://googleads.g.doubleclick.net");
    expect(hdrs["Content-Security-Policy"]).toContain("object-src 'none'");
    expect(hdrs["Content-Security-Policy"]).toContain("frame-ancestors 'none'");

    expect(normalizeLang(undefined)).toBe("tr");
    expect(normalizeLang("uz")).toBe("uz");
    expect(normalizeLang("ru")).toBe("ru");
    expect(normalizeLang("en")).toBe("en");
  });

  it("allows long slug inputs before server slugification and reports field names on Zod errors", () => {
    const longSlug = "turk-dunyasi-ankarada-yeni-bir-donemin-kapisini-araliyor-".repeat(4);
    const ok = articleInputSchema.safeParse({
      title: "Türk Dünyası Ankara'da Yeni Bir Dönemin Kapısını Aralıyor",
      slug: longSlug,
      contentHtml: "<p>Test makale metni.</p>",
      categoryId: "cat_1",
      authorId: "auth_1",
    });
    expect(ok.success).toBe(true);

    const bad = articleInputSchema.safeParse({
      title: "A",
      contentHtml: "<p>Test</p>",
      categoryId: "cat_1",
      authorId: "auth_1",
    });
    expect(bad.success).toBe(false);
    if (!bad.success) {
      expect(formatZodIssue(bad.error)).toContain("title:");
    }
  });

  it("extracts and masks real IPs accurately without guessing missing IPs or locations", async () => {
    const emptyHeaders = new Headers();
    expect(extractRealClientIp(emptyHeaders)).toBeNull();
    expect(maskIpAddress(null)).toBeNull();

    const mappedHeaders = new Headers({ "x-forwarded-for": "::ffff:185.74.4.43, 10.0.0.1" });
    expect(extractRealClientIp(mappedHeaders)).toBe("185.74.4.43");
    expect(maskIpAddress("185.74.4.43")).toBe("185.74.*.*");
    expect(isPublicIp("185.74.4.43")).toBe(true);
    expect(isPublicIp("127.0.0.1")).toBe(false);
    expect(isPublicIp("192.168.1.10")).toBe(false);

    const privateGeo = await resolveGeoLocation(new Headers(), "192.168.1.5");
    expect(privateGeo).toEqual({ country: null, countryCode: null, region: null, city: null });

    const cdnGeo = await resolveGeoLocation(
      new Headers({
        "cf-ipcountry": "UZ",
        "cf-region": "Toshkent",
        "cf-ipcity": "Tashkent",
      }),
      "185.74.4.43"
    );
    expect(cdnGeo.countryCode).toBe("UZ");
    expect(cdnGeo.region).toBe("Toshkent");
    expect(cdnGeo.city).toBe("Tashkent");
  });

  it("parses device types, browsers, OS, bots, and article paths safely", () => {
    const iphone = parseUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"
    );
    expect(iphone.deviceType).toBe("mobile");
    expect(iphone.os).toBe("iOS");
    expect(iphone.browser).toBe("Safari");
    expect(iphone.isBot).toBe(false);

    const tablet = parseUserAgent(
      "Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
    );
    expect(tablet.deviceType).toBe("tablet");
    expect(tablet.os).toBe("Android");
    expect(tablet.browser).toBe("Chrome");

    const desktop = parseUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36 Edg/125.0.0.0"
    );
    expect(desktop.deviceType).toBe("desktop");
    expect(desktop.os).toBe("Windows");
    expect(desktop.browser).toBe("Microsoft Edge");

    const emptyUa = parseUserAgent("");
    expect(emptyUa.deviceType).toBe("unknown");

    expect(parseUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)").isBot).toBe(true);
    expect(extractArticleSlugFromPath("/maqola/turk-dunyasi-ankara")).toBe("turk-dunyasi-ankara");
    expect(extractArticleSlugFromPath("/kategoriya/siyosat")).toBeNull();
    expect(isIgnoredTrackPath("/tm-sec-8a3030ed/analytics")).toBe(true);
    expect(isIgnoredTrackPath("/admin/analytics")).toBe(true);
    expect(isIgnoredTrackPath("/maqola/test")).toBe(false);
  });

  it("parses Telegram news messages, hashtags, categories, sources, and commands safely", () => {
    const parsed = parseTelegramNewsText(
      [
        "Taşkent'te Yeni Enerji Zirvesi Başladı #ekonomi #sondakika #taslak #özbekistan",
        "",
        "Zirvede bölgesel enerji koridorları ve yenilenebilir yatırımlar ele alındı.",
        "Katılımcılar ortak çalışma grubu kurulmasında mutabık kaldı.",
        "Kaynak: https://uza.uz/example-news UzA",
      ].join("\n")
    );

    expect(parsed.isCommand).toBe(false);
    expect(parsed.title).toBe("Taşkent'te Yeni Enerji Zirvesi Başladı");
    expect(parsed.categorySlug).toBe("iqtisodiyot");
    expect(parsed.status).toBe("DRAFT");
    expect(parsed.isBreaking).toBe(true);
    expect(parsed.tags).toEqual(["özbekistan"]);
    expect(parsed.sources).toEqual([{ label: "UzA", url: "https://uza.uz/example-news" }]);
    expect(parsed.contentHtml).toContain("<p>Zirvede bölgesel enerji koridorları");
    expect(parsed.contentHtml).not.toContain("<script");

    const cmd = parseTelegramNewsText("/yardim");
    expect(cmd.isCommand).toBe(true);
    expect(cmd.command).toBe("help");

    const prevAllowed = process.env.TELEGRAM_ALLOWED_USER_IDS;
    process.env.TELEGRAM_ALLOWED_USER_IDS = "123456789, 987654321";
    expect(isAuthorizedTelegramUser(123456789)).toBe(true);
    expect(isAuthorizedTelegramUser(555555)).toBe(false);
    process.env.TELEGRAM_ALLOWED_USER_IDS = prevAllowed;
  });

  it("validates 1453 – Fetih Yolunda Chapter 1 missions and scoring evaluation", () => {
    expect(FETIH_CHAPTER_1.missions.length).toBe(5);
    expect(FETIH_CHAPTER_1.maxScore).toBe(1000);
    for (const mission of FETIH_CHAPTER_1.missions) {
      expect(mission.options.length).toBe(3);
      expect(mission.options.filter((o) => o.isCorrect).length).toBe(1);
      expect(mission.imagePath.startsWith("/images/games/")).toBe(true);
    }

    const perfect = FETIH_CHAPTER_1.missions.map((m) => {
      const right = m.options.find((o) => o.isCorrect)!;
      return {
        missionId: m.id,
        selectedOptionId: right.id,
        isCorrect: true,
        pointsEarned: right.points,
      };
    });
    expect(evaluateChapterScore(perfect, FETIH_CHAPTER_1.maxScore).title).toBe(
      "Fatih’in Başkomutanı"
    );

    const zero = FETIH_CHAPTER_1.missions.map((m) => ({
      missionId: m.id,
      selectedOptionId: "C" as const,
      isCorrect: false,
      pointsEarned: 0,
    }));
    expect(evaluateChapterScore(zero, FETIH_CHAPTER_1.maxScore).title).toBe("Tarih Yolcusu");
  });
});
