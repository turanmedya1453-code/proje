import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { hash as argon2Hash } from "@node-rs/argon2";

const require = createRequire(import.meta.url);

const PERMISSION_DEFS = [
  { key: "articles.read", description: "Maqolalarni ko‘rish", module: "articles" },
  { key: "articles.create", description: "Yangi maqola yaratish", module: "articles" },
  { key: "articles.edit_own", description: "O‘z maqolalarini tahrirlash", module: "articles" },
  { key: "articles.edit_any", description: "Barcha maqolalarni tahrirlash", module: "articles" },
  { key: "articles.publish", description: "Maqolalarni nashr qilish va rejalashtirish", module: "articles" },
  { key: "articles.delete", description: "Maqolalarni o‘chirish va arxivlash", module: "articles" },
  { key: "media.read", description: "Media kutubxonasini ko‘rish", module: "media" },
  { key: "media.upload", description: "Media fayllarni yuklash va tahrirlash", module: "media" },
  { key: "media.delete", description: "Media fayllarni o‘chirish", module: "media" },
  { key: "categories.manage", description: "Kategoriyalarni boshqarish", module: "categories" },
  { key: "authors.manage", description: "Mualliflarni boshqarish", module: "authors" },
  { key: "comments.moderate", description: "Izohlarni moderatsiya qilish", module: "comments" },
  { key: "newsletter.manage", description: "Newsletter va obunachilarni boshqarish", module: "newsletter" },
  { key: "settings.manage", description: "Sayt sozlamalarini boshqarish", module: "settings" },
  { key: "users.manage", description: "Foydalanuvchilar va rollarni boshqarish", module: "users" },
  { key: "audit.read", description: "Xavfsizlik audit jurnallarini ko‘rish", module: "audit" },
  { key: "analytics.read", description: "Ziyaretçi analizi ve takip verilerini görüntüleme", module: "analytics" },
];

const CATEGORIES = [
  { name: "Dunyo", slug: "dunyo", sortOrder: 1, description: "Global voqealar, xalqaro inqirozlar va mintaqaviy o‘zgarishlar." },
  { name: "Siyosat", slug: "siyosat", sortOrder: 2, description: "Jahon siyosati, davlat boshqaruvi va strategik qarorlar." },
  { name: "Diplomatiya", slug: "diplomatiya", sortOrder: 3, description: "Xalqaro munosabatlar, sammitlar, bitimlar va geosiyosiy muvozanat." },
  { name: "Iqtisodiyot", slug: "iqtisodiyot", sortOrder: 4, description: "Global bozorlar, moliya, energetika va transport koridorlari." },
  { name: "Texnologiya", slug: "texnologiya", sortOrder: 5, description: "Sun’iy intellekt, yarimo‘tkazgichlar va texnologik raqobat." },
  { name: "Kiberxavfsizlik", slug: "kiberxavfsizlik", sortOrder: 6, description: "Raqamli diplomatiya, kiberhujumlar tahlili va axborot xavfsizligi." },
  { name: "Tahlil", slug: "tahlil", sortOrder: 7, description: "Tarix, strategik tahlil va chuqur tahririy tadqiqotlar." },
  { name: "Mualliflik maqolalari", slug: "mualliflik-maqolalari", sortOrder: 8, description: "TURAN MEDYA | MUALLIF QALAMIDAN — shaxsiy fikrlar va original esselar." },
];

async function bootstrapDatabase() {
  const storageDir = path.resolve(process.cwd(), process.env.LOCAL_STORAGE_DIR || "./storage/uploads");
  fs.mkdirSync(storageDir, { recursive: true });

  const dbUrl = process.env.DATABASE_URL || "";
  if (dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")) {
    console.log("[railway-start] Deploying PostgreSQL migrations...");
    execSync("npx prisma migrate deploy --schema=prisma/postgresql/schema.prisma", {
      stdio: "inherit",
    });
  }

  const prisma = new PrismaClient();
  try {
    const permIds = [];
    for (const def of PERMISSION_DEFS) {
      const p = await prisma.permission.upsert({
        where: { key: def.key },
        create: def,
        update: { description: def.description, module: def.module },
      });
      permIds.push(p.id);
    }

    const superRole = await prisma.role.upsert({
      where: { name: "SUPER_ADMIN" },
      create: {
        name: "SUPER_ADMIN",
        displayName: "Super Admin",
        description: "Platformaning barcha tizim, xavfsizlik, foydalanuvchi va tahririyat huquqlariga ega oliy administrator.",
        isSystem: true,
      },
      update: {},
    });

    for (const permissionId of permIds) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: superRole.id, permissionId } },
        create: { roleId: superRole.id, permissionId },
        update: {},
      });
    }

    const userCount = await prisma.user.count();
    let ownerId = null;
    if (userCount === 0) {
      const username = (process.env.SEED_ADMIN_USERNAME || "aliyevamirxan1453").trim().toLowerCase();
      const rawPassword = process.env.SEED_ADMIN_PASSWORD || "";
      if (!rawPassword) {
        console.warn("[railway-start] WARNING: SEED_ADMIN_PASSWORD not set; skipping initial user creation.");
      } else {
        const passwordHash = await argon2Hash(rawPassword, {
          algorithm: 2,
          memoryCost: 65536,
          timeCost: 3,
          parallelism: 1,
        });
        const owner = await prisma.user.create({
          data: {
            email: process.env.SEED_ADMIN_EMAIL || `${username}@turanmedya.local`,
            username,
            fullName: "Aliyev Amirxan",
            passwordHash,
            roleId: superRole.id,
            isActive: true,
          },
        });
        ownerId = owner.id;
        console.log(`[railway-start] Created sole SUPER_ADMIN user: ${username}`);
      }
    }

    if ((await prisma.author.count()) === 0) {
      await prisma.author.create({
        data: {
          userId: ownerId,
          name: "Aliyev Amirxan",
          slug: "aliyev-amirxan",
          title: "TURAN MEDYA asoschisi va bosh muharrir",
          bio: "Mustaqil xalqaro jurnalistika va geosiyosiy tahlil platformasi bosh muharriri.",
          avatarUrl: "/images/editorial/author-chief.svg",
          socialLinks: "{}",
          isChiefAuthor: true,
          isActive: true,
        },
      });
    }

    if ((await prisma.category.count()) === 0) {
      for (const c of CATEGORIES) {
        await prisma.category.upsert({
          where: { slug: c.slug },
          create: { ...c, showInNav: true, isActive: true },
          update: {},
        });
      }
    }

    await prisma.siteSetting.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        siteName: "TURAN MEDYA",
        siteTagline: "Mustaqil Xalqaro Jurnalistika, Geosiyosiy Tahlil va Intellektual Platforma",
        siteDescription:
          "Jahon siyosati, diplomatiya, global bozorlar, texnologiya, kiberxavfsizlik va strategik tarixni yorituvchi mustaqil xalqaro raqamli media tashkiloti.",
        logoUrl: "/brand/turan-logo.svg",
        faviconUrl: "/brand/favicon.svg",
        contactEmail: "tahririyat@turanmedya.uz",
        contactPhone: "",
        contactAddress: "",
        socialLinksJson: "{}",
        breakingTickerJson: "[]",
        featuredConfigJson: JSON.stringify({ showAuthorSpotlight: true }),
        footerContentJson: JSON.stringify({
          editorialNote: "TURAN MEDYA — mustaqil tahririy siyosatga ega xalqaro raqamli nashr.",
          copyright: "© 2026 Turan Medya. Barcha huquqlar va ma’lumotlar himoyalangan.",
        }),
        seoDefaultTitle: "TURAN MEDYA — Xalqaro Jurnalistika va Geosiyosiy Tahlil",
        seoDefaultDesc:
          "Jahon siyosati, xalqaro munosabatlar, iqtisodiyot, sun’iy intellekt, kiberxavfsizlik va mualliflik tahlillari.",
        commentsEnabled: true,
        maintenanceMode: false,
      },
      update: {},
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  await bootstrapDatabase();
  const port = process.env.PORT || "3000";
  const nextCli = require.resolve("next/dist/bin/next");
  console.log(`[railway-start] Starting Next.js on 0.0.0.0:${port}...`);
  const child = spawn(process.execPath, [nextCli, "start", "-H", "0.0.0.0", "-p", port], {
    stdio: "inherit",
  });
  child.on("exit", (code) => process.exit(code ?? 0));
}

main().catch((err) => {
  console.error("[railway-start] Fatal error:", err);
  process.exit(1);
});
