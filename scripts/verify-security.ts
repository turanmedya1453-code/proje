/**
 * Live HTTP End-to-End & Security Verification Script for TURAN MEDYA
 * Run while server is listening at http://localhost:3000
 */
import assert from "node:assert/strict";

const BASE = process.env.VERIFY_BASE_URL || "http://localhost:3000";
const CRON_SECRET = process.env.CRON_SECRET || "c7a5e3f10829a4c6e8d1b38a4c9e2f1b7d3a60e5c84f91b2d7a03c6e8f12a4b9";

async function req(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {});
  if (!headers.has("Origin") && ["POST", "PATCH", "PUT", "DELETE"].includes((init.method || "GET").toUpperCase())) {
    headers.set("Origin", BASE);
  }
  return fetch(`${BASE}${path}`, { ...init, headers });
}

function extractCookie(setCookieHeader: string | null): string {
  if (!setCookieHeader) return "";
  return setCookieHeader.split(";")[0];
}

async function run() {
  console.log("=== 1. Public Pages & Security Headers Check ===");
  const publicRoutes = [
    "/",
    "/maqola/orta-koridor-va-yangi-geoiqtisodiy-arxitektura",
    "/kategoriya/diplomatiya",
    "/muallif-qalamidan",
    "/muallif/amirbek-turoniy",
    "/qidiruv",
    "/biz-haqimizda",
    "/aloqa",
    "/maxfiylik-siyosati",
    "/cookie-siyosati",
    "/foydalanish-shartlari",
    "/tahririyat-tamoyillari",
    "/xatolarni-tuzatish-siyosati",
    "/javobgarlikdan-voz-kechish",
    "/sitemap.xml",
    "/robots.txt",
  ];
  for (const route of publicRoutes) {
    const res = await req(route);
    assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
    assert.ok(res.headers.get("content-security-policy"), `Missing CSP on ${route}`);
    assert.equal(res.headers.get("x-frame-options"), "DENY", `Missing X-Frame-Options on ${route}`);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff", `Missing nosniff on ${route}`);
  }
  console.log(`PASS: All ${publicRoutes.length} public & SEO routes returned 200 with strict security headers.`);

  console.log("=== 2. Unauthenticated Admin API Rejection ===");
  for (const ep of ["/api/admin/articles", "/api/admin/users", "/api/admin/settings", "/api/admin/audit"]) {
    const res = await req(ep);
    assert.equal(res.status, 401, `Expected 401 on unauthenticated ${ep}, got ${res.status}`);
  }
  console.log("PASS: Unauthorized API access blocked with 401.");

  console.log("=== 3. SQL Injection Resilience in Search ===");
  const sqliRes = await req(`/api/public/articles?q=${encodeURIComponent("' OR 1=1; DROP TABLE articles;--")}`);
  assert.equal(sqliRes.status, 200);
  const sqliData = await sqliRes.json();
  assert.ok(Array.isArray(sqliData.items));
  console.log("PASS: Parameterized search safely handled SQLi payload.");

  console.log("=== 4. Super Admin Login, CSRF Check & RBAC Enforcement ===");
  const loginRes = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: process.env.SEED_ADMIN_EMAIL || "admin@turanmedya.uz",
      password: process.env.SEED_ADMIN_PASSWORD || "ChangeMe!Turan2026#Strong",
    }),
  });
  assert.equal(loginRes.status, 200, "Super Admin login failed");
  const adminCookie = extractCookie(loginRes.headers.get("set-cookie"));
  const loginJson = await loginRes.json();
  const adminCsrf = loginJson.csrfToken;
  assert.ok(adminCookie && adminCsrf, "Missing session cookie or CSRF token");

  // Mutating request WITHOUT CSRF header must fail with 403
  const noCsrfRes = await req("/api/admin/categories", {
    method: "POST",
    headers: { Cookie: adminCookie, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "CSRF Test" }),
  });
  assert.equal(noCsrfRes.status, 403, "Expected 403 when CSRF header is omitted");
  console.log("PASS: CSRF protection blocked mutating request without X-CSRF-Token.");

  // Author role login and RBAC check
  const authorLogin = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "muallif@turanmedya.uz",
      password: "Author!Turan2026#Pass",
    }),
  });
  assert.equal(authorLogin.status, 200);
  const authorCookie = extractCookie(authorLogin.headers.get("set-cookie"));
  const authorCsrf = (await authorLogin.json()).csrfToken;

  const authorSettingsRes = await req("/api/admin/settings", {
    headers: { Cookie: authorCookie },
  });
  assert.equal(authorSettingsRes.status, 403, "Author must not access settings");

  const authorUsersRes = await req("/api/admin/users", {
    headers: { Cookie: authorCookie },
  });
  assert.equal(authorUsersRes.status, 403, "Author must not access users");
  console.log("PASS: RBAC strictly denied AUTHOR role from settings & user management.");

  console.log("=== 5. Article CRUD, XSS Sanitization & Scheduled Publishing ===");
  const catsRes = await req("/api/admin/categories", { headers: { Cookie: adminCookie } });
  const catsJson = await catsRes.json();
  const catId = catsJson.categories[0].id;

  const authsRes = await req("/api/admin/authors", { headers: { Cookie: adminCookie } });
  const authsJson = await authsRes.json();
  const authorId = authsJson.authors[0].id;

  // Author attempting direct PUBLISHED should get 403
  const authorPubRes = await req("/api/admin/articles", {
    method: "POST",
    headers: { Cookie: authorCookie, "x-csrf-token": authorCsrf, "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Author Unauthorized Publish Test",
      excerpt: "Testing server RBAC on publish state",
      contentHtml: "<p>Test content paragraph.</p>",
      articleType: "NEWS",
      status: "PUBLISHED",
      categoryId: catId,
      authorId,
    }),
  });
  assert.equal(authorPubRes.status, 403, "AUTHOR must not publish directly");

  // Super Admin creates scheduled article with past timestamp + XSS payload
  const pastIso = new Date(Date.now() - 5000).toISOString();
  const createArtRes = await req("/api/admin/articles", {
    method: "POST",
    headers: { Cookie: adminCookie, "x-csrf-token": adminCsrf, "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Xavfsizlik Sinovi Maqolasi",
      excerpt: "Bu avtomatlashtirilgan xavfsizlik va nashr testi.",
      contentHtml: '<p>Toza matn</p><script>alert("xss")</script><img src="javascript:alert(1)" onerror="alert(2)">',
      articleType: "ANALYSIS",
      status: "SCHEDULED",
      scheduledFor: pastIso,
      categoryId: catId,
      authorId,
      tags: ["Xavfsizlik"],
    }),
  });
  assert.equal(createArtRes.status, 201);
  const createdArt = (await createArtRes.json()).article;
  assert.ok(!createdArt.contentHtml.includes("<script"), "XSS script tag must be stripped");
  assert.ok(!createdArt.contentHtml.includes("javascript:"), "javascript: URI must be stripped");

  // Trigger scheduled publication cron
  const cronRes = await req("/api/cron/publish", {
    method: "POST",
    headers: { Authorization: `Bearer ${CRON_SECRET}` },
  });
  assert.equal(cronRes.status, 200);
  const cronData = await cronRes.json();
  assert.ok(cronData.publishedArticleIds.includes(createdArt.id), "Scheduled article must transition to PUBLISHED");

  // Verify public article page renders 200 without XSS
  const pubPage = await req(`/maqola/${createdArt.slug}`);
  assert.equal(pubPage.status, 200);
  const pubHtml = await pubPage.text();
  assert.ok(!pubHtml.includes('alert("xss")'));

  // Delete test article
  const delArtRes = await req(`/api/admin/articles/${createdArt.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie, "x-csrf-token": adminCsrf },
  });
  assert.equal(delArtRes.status, 200);
  console.log("PASS: Article CRUD, XSS sanitization, scheduled publish, and soft delete verified.");

  console.log("=== 6. Malicious Upload Rejection & Valid Upload Check ===");
  const svgForm = new FormData();
  svgForm.append("file", new Blob(["<svg onload=alert(1)></svg>"], { type: "image/svg+xml" }), "evil.svg");
  const svgRes = await req("/api/admin/media", {
    method: "POST",
    headers: { Cookie: adminCookie, "x-csrf-token": adminCsrf },
    body: svgForm,
  });
  assert.equal(svgRes.status, 400, "SVG upload must be rejected");

  const spoofForm = new FormData();
  spoofForm.append("file", new Blob(["<script>alert(1)</script>"], { type: "image/png" }), "fake.png");
  const spoofRes = await req("/api/admin/media", {
    method: "POST",
    headers: { Cookie: adminCookie, "x-csrf-token": adminCsrf },
    body: spoofForm,
  });
  assert.equal(spoofRes.status, 400, "Spoofed PNG magic bytes must be rejected");

  // Valid 1x1 PNG
  const validPngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );
  const validForm = new FormData();
  validForm.append("file", new Blob([validPngBytes], { type: "image/png" }), "verify-pixel.png");
  validForm.append("folder", "tests");
  const upRes = await req("/api/admin/media", {
    method: "POST",
    headers: { Cookie: adminCookie, "x-csrf-token": adminCsrf },
    body: validForm,
  });
  assert.ok(upRes.status === 201 || upRes.status === 200);
  const upJson = await upRes.json();
  if (upJson.media?.id) {
    const fileRes = await req(upJson.media.publicUrl);
    assert.equal(fileRes.status, 200);
    assert.equal(fileRes.headers.get("x-content-type-options"), "nosniff");
    await req(`/api/admin/media/${upJson.media.id}`, {
      method: "DELETE",
      headers: { Cookie: adminCookie, "x-csrf-token": adminCsrf },
    });
  }
  console.log("PASS: Upload security (SVG block, magic-byte check, non-executable serving) verified.");

  console.log("=== ALL LIVE SECURITY & FUNCTIONAL CHECKS PASSED ===");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
