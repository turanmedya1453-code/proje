# TURAN MEDYA — Professional Raqamli Media Platformasi

**TURAN MEDYA** — xalqaro jurnalistika, geosiyosiy tahlil, diplomatiya, iqtisodiyot, texnologiya, sun’iy intellekt, kiberxavfsizlik va mualliflik esselarini nashr etish uchun mo‘ljallangan to‘liq funksional Full-Stack raqamli media platformasi va xavfsiz CMS tizimi.

---

## Texnologiyalar Steki

- **Framework:** Next.js 15 (App Router, SSR & Dynamic Metadata)
- **Til:** TypeScript (strict mode)
- **Dizayn:** Tailwind CSS (Light / Dark rejimlar, Midnight Navy `#101C2C`, Charcoal `#171B22`, Gold `#C5A15B`, Warm Ivory `#F5F2EA`)
- **Database & ORM:** Prisma ORM (mahalliy tezkor ishga tushirish uchun SQLite `dev.db` + production uchun PostgreSQL sxemasi va SQL migratsiyasi `prisma/postgresql/`)
- **Xavfsizlik:** `@node-rs/argon2` (Argon2id), `otpauth` + `qrcode` (TOTP MFA), `sanitize-html` (qat’iy allowlist XSS himoyasi), `zod` (schema validation), AES-256-GCM (MFA kalitlarini shifrlash), session-bound HMAC CSRF, DB-backed Rate Limiting, Magic-byte Upload Scanner.
- **Rich Text Editor:** TipTap (H1–H6, jadvallar, rasm yuklash, video embed, ichki maqola havolalari, iqtiboslar).
- **Media Storage:** Xavfsiz non-executable mahalliy ombor (`./storage/uploads`) yoki S3-compatible ombor (`@aws-sdk/client-s3`).

---

## Loyiha Strukturasi

```text
Turan Medya/
├── index.html                  # Desktop kirish portali (jonli serverga yo‘naltiradi)
├── start-turan-medya.bat       # Windows 1-klik server ishga tushirgich
├── prisma/
│   ├── schema.prisma           # SQLite lokal ishlab chiqish sxemasi (16+ jadvallar)
│   ├── seed.ts                 # Boshlang‘ich rollar, ruxsatlar, mualliflar va maqolalar
│   └── postgresql/             # Production PostgreSQL sxemasi va 0001_init migratsiyasi
├── public/
│   ├── brand/                  # TURAN MEDYA SVG logotiplari va favicon
│   └── images/editorial/       # Tahririy muqova rasmlari va muallif portretlari
├── src/
│   ├── app/                    # Ommaviy sahifalar, /admin CMS va API route-lar
│   ├── components/             # UI komponentlar (Header, Footer, Editor, AdminShell)
│   └── lib/
│       ├── security/           # Crypto, MFA, CSRF, RBAC, Sanitize, Upload, Audit, Headers
│       ├── validation/         # Zod kiruvchi ma’lumotlar sxemalari
│       ├── scheduler.ts        # Rejalashtirilgan nashrlar dvigateli
│       └── prisma.ts           # Prisma Client singleton
├── scripts/verify-security.ts  # Jonli HTTP xavfsizlik va funksional test skripti
└── tests/security.test.ts      # Vitest xavfsizlik unit testlari
```

---

## O‘rnatish bo‘yicha yo‘riqnoma (Mahalliy muhit)

### 1. Talablar
- Node.js `v20+` (tavsiya: `v24 LTS`)
- npm `v10+`

### 2. Muhit o‘zgaruvchilarini sozlash
`.env.example` faylidan `.env` yarating va barcha maxfiy kalitlarni tasodifiy qiymatlar bilan to‘ldiring:
```bash
cp .env.example .env
```

### 3. Kutubxonalarni o‘rnatish va ma’lumotlar bazasini tayyorlash
```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
```

### 4. Serverni ishga tushirish
- Ishlab chiqish rejimi:
  ```bash
  npm run dev
  ```
- Yoki Windows da `start-turan-medya.bat` faylini ishga tushiring.
- Production rejimi:
  ```bash
  npm run build
  npm start
  ```

Sayt manzili: `http://localhost:3000`
Admin Panel manzili: `http://localhost:3000/admin`
