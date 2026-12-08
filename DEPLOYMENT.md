# TURAN MEDYA — Production Deployment Yo‘riqnomasi

## 1. PostgreSQL Ma’lumotlar Bazasini Sozlash

Mahalliy ishlab chiqish uchun `prisma/schema.prisma` SQLite dan foydalanadi. Production serverda PostgreSQL ishlatish uchun:

1. `docker-compose.yml` orqali yoki boshqariladigan PostgreSQL 16+ serverini ishga tushiring.
2. Minimal ruxsatlarga ega alohida database foydalanuvchisi yarating (`CREATE`/`DROP` huquqisiz, faqat jadval DML huquqlari ilova foydalanuvchisi uchun).
3. `.env` faylida `DATABASE_URL` ni PostgreSQL manziliga o‘zgartiring:
   ```env
   DATABASE_URL="postgresql://turan_app:STRONG_PASSWORD@127.0.0.1:5432/turan_medya?schema=public&sslmode=require"
   ```
4. PostgreSQL sxemasi bo‘yicha Prisma Client va migratsiyani bajaring:
   ```bash
   npx prisma generate --schema=prisma/postgresql/schema.prisma
   npx prisma migrate deploy --schema=prisma/postgresql/schema.prisma
   npm run db:seed
   ```

---

## 2. Production Muhit O‘zgaruvchilari (Majburiy)

Production serverda quyidagilarni qat’iy sozlang:

```env
NODE_ENV="production"
NEXT_PUBLIC_SITE_URL="https://turanmedya.uz"
ALLOW_INSECURE_LOCAL_COOKIES="false"
ENFORCE_HTTPS="true"

# Har biri kamida 64 ta hex belgidan iborat bo‘lsin:
SESSION_SECRET="<64-hex-random>"
CSRF_SECRET="<64-hex-random>"
MFA_ENCRYPTION_KEY="<64-hex-random>"
CRON_SECRET="<64-hex-random>"
```

---

## 3. S3-Compatible Media Storage

Mahalliy disk o‘rniga Cloudflare R2, MinIO yoki AWS S3 ishlatish uchun:

```env
STORAGE_DRIVER="s3"
S3_ENDPOINT="https://<account>.r2.cloudflarestorage.com"
S3_BUCKET="turan-medya-media"
S3_REGION="auto"
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."
S3_PUBLIC_BASE_URL="https://cdn.turanmedya.uz"
```

---

## 4. HTTPS, HSTS va Reverse Proxy (Nginx / Caddy)

1. Ilovani `127.0.0.1:3000` da `npm run build && npm start` orqali PM2 yoki systemd bilan ishga tushiring.
2. Nginx / Caddy orqali TLS 1.3 sertifikati (Let's Encrypt) o‘rnating va `X-Forwarded-Proto: https` hamda `X-Forwarded-For` sarlavhalarini uzating.
3. Ilova middleware-i `NODE_ENV=production` rejimida avtomatik ravishda `Strict-Transport-Security` (HSTS) va qat’iy CSP sarlavhalarini qo‘shadi.

---

## 5. Rejalashtirilgan Nashrlar (Cron Worker)

Har 1 daqiqada `POST /api/cron/publish` endpointini chaqirib turish uchun tizim cron vazifasini qo‘shing:

```bash
* * * * * curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://turanmedya.uz/api/cron/publish >/dev/null
```

---

## 6. Ma’lumotlar Bazasini Zaxiralash (Backup)

Har kuni avtomatik zaxira nusxasi oling:
```bash
pg_dump -Fc -U turan_app turan_medya > /backups/turan_medya_$(date +%F).dump
```
