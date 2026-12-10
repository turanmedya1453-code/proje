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
});
