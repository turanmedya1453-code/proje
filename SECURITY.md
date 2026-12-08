# TURAN MEDYA — Kiberxavfsizlik Arxitekturasi va Sinovlar Hujjati

## 1. Joriy Etilgan OWASP Top 10 Himoya Mexanizmlari

| Xavfsizlik Yo‘nalishi | Amalga Oshirilgan Texnik Nazorat | Fayl / Modul |
| :--- | :--- | :--- |
| **XSS Himoyasi (A03)** | `sanitize-html` qat’iy allowlist sanitizatsiyasi; `<script>`, event handlerlar (`onerror`, `onclick`), `javascript:` / `data:` URL lar va SVG teglari bloklanadi; `iframe` faqat YouTube/Vimeo HTTPS manzillariga cheklangan; oddiy matn maydonlari HTML dan tozalanadi; qat’iy `Content-Security-Policy` va `X-Content-Type-Options: nosniff`. | `src/lib/security/sanitize.ts`, `src/lib/security/headers.ts` |
| **SQL Injection Himoyasi (A03)** | Barcha DB so‘rovlari Prisma ORM parametrlashtirilgan so‘rovlari orqali bajariladi; xom string konkatenatsiyasi ishlatilmaydi; barcha kiruvchi parametrlar `zod` sxemalari bilan tekshiriladi. | `src/lib/validation/schemas.ts`, `src/app/api/**` |
| **Autentifikatsiya va Sessiya (A07)** | `@node-rs/argon2` (Argon2id, 64 MiB memory, 3 iterations); DB-backed login rate limiting (15 urinish / 15 daq IP) va 5 xato urinishdan keyin 15 daqiqalik hisob blokirovkasi; `HttpOnly`, `SameSite=Lax`, `Secure` (production) sessiya cookielari; 2 soatlik idle va 24 soatlik mutlaq muddat; MFA dan keyin Session Rotation; AES-256-GCM shifrlangan TOTP MFA va Argon2id zaxira kodlar; 30 daqiqalik bir martalik SHA-256 parol tiklash tokenlari. | `src/lib/security/crypto.ts`, `src/lib/security/rbac.ts`, `src/lib/security/mfa.ts` |
| **CSRF Himoyasi** | Barcha o‘zgartiruvchi (`/api/admin/*`, `/api/auth/*`) so‘rovlar uchun `Origin`/`Referer` tekshiruvi hamda sessiyaga bog‘langan HMAC-SHA256 `X-CSRF-Token` (`crypto.timingSafeEqual`) tekshiruvi. | `src/lib/security/csrf.ts` |
| **Kirish Nazorati / RBAC (A01)** | Har bir admin API endpointida server tomonida `requireApiAuth()` va ruxsat (`PermissionKey`) tekshiruvi (`SUPER_ADMIN`, `ADMIN`, `EDITOR`, `AUTHOR`). `AUTHOR` o‘z maqolasidan tashqarisini tahrirlay olmaydi va nashr qila olmaydi. | `src/lib/security/rbac.ts` |
| **Fayl Yuklash Xavfsizligi** | Kengaytma allowlist (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.mp4`, `.webm`), **SVG va bajariladigan fayllar taqiqlangan**; haqiqiy **magic bytes** imzosi tekshiruvi; polyglot/PE/ELF/script imzo skaneri; tasodifiy UUID fayl nomi (`Path Traversal` oldini olish); `public/` dan tashqarida saqlash va `nosniff` bilan xizmat ko‘rsatish; SHA-256 dublikat nazorati. | `src/lib/security/upload.ts`, `src/app/api/media/file/[...key]/route.ts` |
| **SSRF / Open Redirect** | Ichki/private/metadata IP larni (`127.0.0.1`, `169.254.169.254`, `10.x`, `172.16-31.x`, `192.168.x`) bloklash; faqat nisbiy `/...` yo‘llarga redirect ruxsati. | `src/lib/security/sanitize.ts` |
| **Audit va Maxfiylik (A09)** | Barcha autentifikatsiya, nashr, o‘chirish, yuklash, sozlama va foydalanuvchi o‘zgarishlari `audit_logs` jadvalida IP va User-Agent bilan qayd etiladi; stack trace foydalanuvchiga qaytarilmaydi. | `src/lib/security/audit.ts` |

---

## 2. Mavjud Cheklovlar va Muhim Eslatmalar

1. **CSP `script-src 'unsafe-inline'`:** Next.js App Router hydration skriptlari sababli `script-src` da `'unsafe-inline'` qoldirilgan (`'unsafe-eval'` esa production rejimida o‘chirilgan). Dinamik nonce-based CSP uchun Nginx/Next nonce middleware qo‘shish tavsiya etiladi.
2. **Antivirus:** `scanBufferForThreats()` ichki magic-byte va zararli imzo (PE/ELF/PHP/SVG/JS) tekshiruvini bajaradi; to‘liq korporativ antivirus uchun yuklash oqimiga ClamAV (`clamd`) ulanishi tavsiya etiladi.
3. **Email Yetkazib Berish:** Agar `SMTP_HOST` va `SMTP_USER` sozlanmagan bo‘lsa, parol tiklash va newsletter jo‘natishlari xavfsiz mahalliy `storage/outbox/` papkasiga yoziladi. Production muhitda haqiqiy SMTP provayderini sozlang.
4. **Mahalliy Cookie Sozlamasi:** Mahalliy `http://localhost:3000` sinovlari uchun `.env` da `ALLOW_INSECURE_LOCAL_COOKIES="true"` belgilangan. HTTPS ostidagi production muhitda bu qiymatni albatta `"false"` qiling.
5. **Kutubxona Xavfsizligi (`npm audit`):** Ishlab chiqish va ishga tushirish davrida aniqlangan dependency advisory-lar alohida tekshiriladi va yakuniy test hisobotida aniq qayd etiladi.
