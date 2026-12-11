import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/security/crypto";
import { generateSecureToken } from "../src/lib/security/crypto";

const prisma = new PrismaClient();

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

const ROLE_MATRIX: Record<string, { displayName: string; description: string; permissions: string[] }> = {
  SUPER_ADMIN: {
    displayName: "Super Admin",
    description: "Platformaning barcha tizim, xavfsizlik, foydalanuvchi va tahririyat huquqlariga ega oliy administrator.",
    permissions: PERMISSION_DEFS.map((p) => p.key),
  },
  ADMIN: {
    displayName: "Administrator",
    description: "Tahririyat, kontent, media, izohlar, obunachilar va sayt sozlamalarini boshqaruvchi administrator.",
    permissions: PERMISSION_DEFS.filter((p) => p.key !== "users.manage" && p.key !== "analytics.read").map((p) => p.key),
  },
  EDITOR: {
    displayName: "Muharrir",
    description: "Barcha maqolalarni ko‘rib chiqish, tahrirlash, nashrga chiqarish va izohlarni moderatsiya qilish huquqiga ega.",
    permissions: [
      "articles.read",
      "articles.create",
      "articles.edit_own",
      "articles.edit_any",
      "articles.publish",
      "articles.delete",
      "media.read",
      "media.upload",
      "categories.manage",
      "authors.manage",
      "comments.moderate",
      "newsletter.manage",
    ],
  },
  AUTHOR: {
    displayName: "Muallif",
    description: "Faqat o‘z maqolalarini yaratish, tahrirlash va media yuklash huquqiga ega muallif.",
    permissions: ["articles.read", "articles.create", "articles.edit_own", "media.read", "media.upload"],
  },
};

async function main() {
  console.log("Seeding TURAN MEDYA relational database...");

  // 1. Upsert permissions
  const permMap = new Map<string, string>();
  for (const def of PERMISSION_DEFS) {
    const p = await prisma.permission.upsert({
      where: { key: def.key },
      create: def,
      update: { description: def.description, module: def.module },
    });
    permMap.set(def.key, p.id);
  }

  // 2. Upsert roles and role_permissions
  const roleMap = new Map<string, string>();
  for (const [roleName, cfg] of Object.entries(ROLE_MATRIX)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      create: {
        name: roleName,
        displayName: cfg.displayName,
        description: cfg.description,
        isSystem: true,
      },
      update: {
        displayName: cfg.displayName,
        description: cfg.description,
      },
    });
    roleMap.set(roleName, role.id);

    for (const permKey of cfg.permissions) {
      const permId = permMap.get(permKey);
      if (!permId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
        create: { roleId: role.id, permissionId: permId },
        update: {},
      });
    }
  }

  // 3. Upsert users (Super Admin, Editor, Author)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@turanmedya.uz";
  const adminPass = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!Turan2026#Strong";

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      username: "turan.admin",
      fullName: "Amirbek Turoniy",
      passwordHash: await hashPassword(adminPass),
      roleId: roleMap.get("SUPER_ADMIN")!,
      isActive: true,
    },
    update: {},
  });

  const editorUser = await prisma.user.upsert({
    where: { email: "muharrir@turanmedya.uz" },
    create: {
      email: "muharrir@turanmedya.uz",
      username: "dilnoza.editor",
      fullName: "Dilnoza Qosimova",
      passwordHash: await hashPassword("Editor!Turan2026#Pass"),
      roleId: roleMap.get("EDITOR")!,
      isActive: true,
    },
    update: {},
  });

  const authorUser = await prisma.user.upsert({
    where: { email: "muallif@turanmedya.uz" },
    create: {
      email: "muallif@turanmedya.uz",
      username: "sardor.author",
      fullName: "Sardorbek Alimov",
      passwordHash: await hashPassword("Author!Turan2026#Pass"),
      roleId: roleMap.get("AUTHOR")!,
      isActive: true,
    },
    update: {},
  });

  // 4. Upsert Authors
  const chiefAuthor = await prisma.author.upsert({
    where: { slug: "amirbek-turoniy" },
    create: {
      userId: superAdmin.id,
      name: "Amirbek Turoniy",
      slug: "amirbek-turoniy",
      title: "TURAN MEDYA asoschisi, bosh muharrir va geosiyosiy tahlilchi",
      bio: "Xalqaro munosabatlar, Yevroosiyo geosiyosati, raqamli suverenitet va strategik tarix bo‘yicha mustaqil tadqiqotchi hamda publitsist. 15 yildan ortiq vaqt davomida xalqaro diplomatiya, xavfsizlik arxitekturasi va geoiqtisodiy jarayonlarni yoritib keladi.",
      avatarUrl: "/images/editorial/author-chief.svg",
      email: "amirbek@turanmedya.uz",
      socialLinks: JSON.stringify({
        x: "https://x.com/turanmedya",
        telegram: "https://t.me/turanmedya",
        linkedin: "https://linkedin.com/company/turanmedya",
        website: "https://turanmedya.uz",
      }),
      isChiefAuthor: true,
      isActive: true,
    },
    update: {},
  });

  const editorAuthor = await prisma.author.upsert({
    where: { slug: "dilnoza-qosimova" },
    create: {
      userId: editorUser.id,
      name: "Dilnoza Qosimova",
      slug: "dilnoza-qosimova",
      title: "Xalqaro iqtisodiyot va diplomatiya bo‘limi bosh muharriri",
      bio: "Global savdo yo‘laklari, energiya diplomatiyasi va Markaziy Osiyo iqtisodiy integratsiyasi masalalariga ixtisoslashgan tahlilchi.",
      avatarUrl: "/images/editorial/author-editor.svg",
      email: "dilnoza@turanmedya.uz",
      socialLinks: JSON.stringify({
        x: "https://x.com/turanmedya",
        linkedin: "https://linkedin.com",
      }),
      isChiefAuthor: false,
      isActive: true,
    },
    update: {},
  });

  const cyberAuthor = await prisma.author.upsert({
    where: { slug: "sardorbek-alimov" },
    create: {
      userId: authorUser.id,
      name: "Sardorbek Alimov",
      slug: "sardorbek-alimov",
      title: "Kiberxavfsizlik va sun’iy intellekt bo‘yicha katta sharhlovchi",
      bio: "Kibermudofaa, raqamli diplomatiya, sun’iy intellekt boshqaruvi va muhim infratuzilma xavfsizligi bo‘yicha muallif.",
      avatarUrl: "/images/editorial/author-tech.svg",
      email: "sardor@turanmedya.uz",
      socialLinks: JSON.stringify({
        x: "https://x.com/turanmedya",
        telegram: "https://t.me/turanmedya",
      }),
      isChiefAuthor: false,
      isActive: true,
    },
    update: {},
  });

  // 5. Upsert Categories (matching Main Navigation)
  const categoryDefs = [
    { name: "Dunyo", slug: "dunyo", sortOrder: 1, description: "Global voqealar, xalqaro inqirozlar va mintaqaviy o‘zgarishlar." },
    { name: "Siyosat", slug: "siyosat", sortOrder: 2, description: "Jahon siyosati, davlat boshqaruvi va strategik qarorlar." },
    { name: "Diplomatiya", slug: "diplomatiya", sortOrder: 3, description: "Xalqaro munosabatlar, sammitlar, bitimlar va geosiyosiy muvozanat." },
    { name: "Iqtisodiyot", slug: "iqtisodiyot", sortOrder: 4, description: "Global bozorlar, moliya, energetika va transport koridorlari." },
    { name: "Texnologiya", slug: "texnologiya", sortOrder: 5, description: "Sun’iy intellekt, yarimo‘tkazgichlar va texnologik raqobat." },
    { name: "Kiberxavfsizlik", slug: "kiberxavfsizlik", sortOrder: 6, description: "Raqamli diplomatiya, kiberhujumlar tahlili va axborot xavfsizligi." },
    { name: "Tahlil", slug: "tahlil", sortOrder: 7, description: "Tarix, strategik tahlil va chuqur tahririy tadqiqotlar." },
    { name: "Mualliflik maqolalari", slug: "mualliflik-maqolalari", sortOrder: 8, description: "TURAN MEDYA | MUALLIF QALAMIDAN — shaxsiy fikrlar va original esselar." },
  ];

  const catMap = new Map<string, string>();
  for (const c of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      create: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        sortOrder: c.sortOrder,
        showInNav: true,
        isActive: true,
      },
      update: {
        name: c.name,
        description: c.description,
        sortOrder: c.sortOrder,
      },
    });
    catMap.set(c.slug, cat.id);
  }

  // Subcategory example under Tahlil
  await prisma.category.upsert({
    where: { slug: "tarix-va-strategiya" },
    create: {
      name: "Tarix va strategiya",
      slug: "tarix-va-strategiya",
      description: "Tarixiy jarayonlarning zamonaviy geosiyosatga ta’siri.",
      parentId: catMap.get("tahlil")!,
      sortOrder: 9,
      showInNav: false,
      isActive: true,
    },
    update: {},
  });

  // 6. Seed Tags
  const tagNames = [
    "Geosiyosat",
    "Yevroosiyo",
    "Diplomatiya",
    "Sun’iy intellekt",
    "Kiberxavfsizlik",
    "Markaziy Osiyo",
    "Global iqtisodiyot",
    "Energetika",
    "Raqamli suverenitet",
    "Strategik tahlil",
    "Tarix",
  ];
  const tagMap = new Map<string, string>();
  for (const name of tagNames) {
    const slug = name
      .toLowerCase()
      .replace(/[‘']/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const tag = await prisma.tag.upsert({
      where: { slug },
      create: { name, slug },
      update: { name },
    });
    tagMap.set(slug, tag.id);
  }

  // 7. Seed Site Settings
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
      contactPhone: "+998 71 200 45 90",
      contactAddress: "Toshkent shahri, Amir Temur shoh ko‘chasi, 108",
      socialLinksJson: JSON.stringify({
        x: "https://x.com/turanmedya",
        telegram: "https://t.me/turanmedya",
        youtube: "https://youtube.com/@turanmedya",
        linkedin: "https://linkedin.com/company/turanmedya",
      }),
      breakingTickerJson: JSON.stringify([
        { text: "Yevroosiyo transport koridorlari bo‘yicha yangi ko‘p tomonlama bitim imzolandi", slug: "orta-koridor-va-yangi-geoiqtisodiy-arxitektura" },
        { text: "Global kiberdiplomatiya forumida muhim infratuzilmani himoyalash protokoli qabul qilindi", slug: "raqamli-suverenitet-va-kiberdiplomatiya-yangi-chegaralari" },
        { text: "Sun’iy intellekt chiplari bozorida strategik raqobat yangi bosqichga chiqdi", slug: "suniy-intellekt-va-yarimotkazgichlar-geosiyosati" },
      ]),
      featuredConfigJson: JSON.stringify({
        showBreakingBar: true,
        showAuthorSpotlight: true,
      }),
      footerContentJson: JSON.stringify({
        editorialNote: "TURAN MEDYA — mustaqil tahririy siyosatga ega xalqaro raqamli nashr. Faktlarga asoslangan jurnalistika va mualliflik fikrlari aniq ajratiladi.",
        copyright: "© 2026 TURAN MEDYA. Barcha huquqlar himoyalangan.",
      }),
      seoDefaultTitle: "TURAN MEDYA — Xalqaro Jurnalistika va Geosiyosiy Tahlil",
      seoDefaultDesc:
        "Jahon siyosati, xalqaro munosabatlar, iqtisodiyot, sun’iy intellekt, kiberxavfsizlik va mualliflik tahlillari.",
      commentsEnabled: true,
      maintenanceMode: false,
    },
    update: {},
  });

  // 8. Seed Rich Authoritative Articles across all sections & types
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000);

  const seedArticles = [
    {
      title: "O‘rta koridor va yangi geoiqtisodiy arxitektura: Yevroosiyo markazida kuchlar muvozanati",
      slug: "orta-koridor-va-yangi-geoiqtisodiy-arxitektura",
      excerpt:
        "Transkaspiy transport yo‘lagi va Markaziy Osiyoning strategik logistika tuguniga aylanishi global savdo xaritasini qanday qayta chizmoqda?",
      articleType: "ANALYSIS",
      status: "PUBLISHED",
      isFeatured: true,
      isBreaking: true,
      isEditorsPick: true,
      isAuthorColumn: false,
      categorySlug: "diplomatiya",
      authorId: chiefAuthor.id,
      coverImageUrl: "/images/editorial/cover-geopolitics.svg",
      coverImageAlt: "Yevroosiyo transport koridorlari va geosiyosiy xarita tahlili",
      coverImageCaption: "TURAN MEDYA Tahlil markazi: Transkaspiy logistika tarmog‘i sxemasi",
      viewCount: 18420,
      publishedAt: hoursAgo(2),
      tags: ["geosiyosat", "yevroosiyo", "diplomatiya", "markaziy-osiyo"],
      contentHtml: `
        <p>So‘nggi besh yil ichida global ta’minot zanjirlaridagi keskin siljishlar Yevroosiyo qit’asining markaziy qismiga bo‘lgan strategik e’tiborni misli ko‘rilmagan darajada oshirdi. An’anaviy dengiz va shimoliy quruqlik yo‘nalishlari bilan bir qatorda <strong>O‘rta koridor</strong> (Transkaspiy xalqaro transport yo‘nalishi) endilikda shunchaki muqobil yo‘l emas, balki geoiqtisodiy zaruratga aylanmoqda.</p>
        <h2>Logistika va diplomatik hamkorlikning tutash nuqtasi</h2>
        <p>Markaziy Osiyo, Janubiy Kavkaz va Turkiya o‘rtasidagi bojxona tartib-taomillarini raqamlashtirish hamda port infratuzilmasini modernizatsiya qilish yuk tashish muddatlarini sezilarli qisqartirdi. Bu jarayon faqat iqtisodiy samara bilan cheklanmay, mintaqa davlatlarining tashqi siyosiy sub’ektivligini ham mustahkamlamoqda.</p>
        <blockquote>“Infratuzilma ustidan nazorat va tranzit ishonchliligi XXI asr diplomatiyasida harbiy ittifoqlardan kam bo‘lmagan strategik vaznga ega.”</blockquote>
        <h3>Asosiy strategik ustunliklar</h3>
        <ul>
          <li>Ko‘p vektorli savdo oqimlarining xavfsiz diversifikatsiyasi;</li>
          <li>Energetika va yashil vodorod tarmoqlarining yagona koridorga birlashuvi;</li>
          <li>Raqamli bojxona va yagona tranzit hujjatlari tizimining joriy etilishi.</li>
        </ul>
        <p>Kelgusi o‘n yillikda bu yo‘lakning muvaffaqiyati nafaqat temiryo‘l va portlarga kiritilayotgan sarmoyaga, balki ishtirokchi davlatlar o‘rtasidagi uzoq muddatli siyosiy ishonch va huquqiy uyg‘unlikka bog‘liq bo‘ladi.</p>
      `,
    },
    {
      title: "Ko‘p qutbli dunyo illuziyasi va real kuch markazlari: Muallif nigohi",
      slug: "kop-qutbli-dunyo-illuziyasi-va-real-kuch-markazlari",
      excerpt:
        "Xalqaro munosabatlardagi yangi tartibot haqida balandparvoz shiorlar ortida qanday real texnologik, moliyaviy va madaniy omillar yotibdi?",
      articleType: "OPINION",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: false,
      isEditorsPick: true,
      isAuthorColumn: true,
      categorySlug: "mualliflik-maqolalari",
      authorId: chiefAuthor.id,
      coverImageUrl: "/images/editorial/cover-author-column.svg",
      coverImageAlt: "Muallif qalamidan — Strategik tahlil rukni",
      coverImageCaption: "TURAN MEDYA | MUALLIF QALAMIDAN maxsus tahliliy essesi",
      viewCount: 14950,
      publishedAt: hoursAgo(6),
      tags: ["geosiyosat", "strategik-tahlil", "tarix"],
      contentHtml: `
        <p>Bugungi xalqaro siyosiy lug‘atda “ko‘p qutbli dunyo” iborasi eng ko‘p ishlatiladigan tushunchaga aylandi. Biroq siyosiy shiorlar bilan real strategik qudrat o‘rtasidagi tafovut ko‘pincha e’tibordan chetda qoladi. Haqiqiy qutb bo‘lish uchun geografik kenglik yoki demografik ko‘lam yetarli emas; buning uchun mustaqil texnologik baza, moliyaviy barqarorlik va intellektual jozibadorlik zarur.</p>
        <h2>Tarixiy saboqlar va mustaqil tafakkur ehtiyoji</h2>
        <p>Tarix shuni ko‘rsatadiki, o‘tish davrlarida kichik va o‘rta davlatlar uchun eng katta xavf — begona konseptual qoliplar bilan fikrlashdir. Mintaqamizning o‘z strategik maktabi shakllanmas ekan, tashqi markazlarning kun tartibiga moslashishdan nariga o‘ta olmaymiz.</p>
        <blockquote>“Mustaqil davlatning eng muhim qal’asi — bu uning jamoaviy xotirasi, ilmiy tafakkuri va o‘z milliy manfaatini tiniq anglash qobiliyatidir.”</blockquote>
        <p>Shu bois intellektual suverenitet masalasi bugun har qanday diplomatik deklaratsiyadan ko‘ra dolzarbroqdir.</p>
      `,
    },
    {
      title: "Raqamli suverenitet va kiberdiplomatiyaning yangi chegaralari",
      slug: "raqamli-suverenitet-va-kiberdiplomatiya-yangi-chegaralari",
      excerpt:
        "Muhim davlat infratuzilmasiga qarshi kiberoperatsiyalar xalqaro huquq va diplomatik muzokaralar kun tartibini tubdan o‘zgartirmoqda.",
      articleType: "ANALYSIS",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: true,
      isEditorsPick: false,
      isAuthorColumn: false,
      categorySlug: "kiberxavfsizlik",
      authorId: cyberAuthor.id,
      coverImageUrl: "/images/editorial/cover-cyber.svg",
      coverImageAlt: "Kiberxavfsizlik va raqamli diplomatiya tizimi",
      coverImageCaption: "Kiberxavfsizlik tahlili: Kritik infratuzilma himoyasi",
      viewCount: 11230,
      publishedAt: hoursAgo(10),
      tags: ["kiberxavfsizlik", "raqamli-suverenitet", "diplomatiya"],
      contentHtml: `
        <p>Zamonaviy davlatlarning energetika tarmoqlari, bank tizimlari va aloqa yo‘ldoshlari raqamli boshqaruvga o‘tishi bilan milliy xavfsizlik tushunchasi fizik chegaralardan kibermakonga ko‘chdi. Endilikda elchixonalar va xalqaro tashkilotlarda kiberattashelar faoliyati odatiy holga aylanmoqda.</p>
        <h2>Zero Trust va milliy kiberchidamlilik</h2>
        <p>Xalqaro ekspertlar fikricha, kiberhujumlarning oldini olishda faqat mudofaa devorlari yetarli emas. Davlat organlari va xususiy sektor o‘rtasida tezkor tahdid almashinuvi, shifrlash standartlari va sun’iy intellektga asoslangan anomaliya aniqlash tizimlari hal qiluvchi ahamiyat kasb etmoqda.</p>
      `,
    },
    {
      title: "Sun’iy intellekt va yarimo‘tkazgichlar geosiyosati: Yangi texnologik poyga",
      slug: "suniy-intellekt-va-yarimotkazgichlar-geosiyosati",
      excerpt:
        "Ilg‘or hisoblash chiplari ustidan eksport cheklovlari va milliy AI infratuzilmasini qurish poygasi jahon iqtisodiyotini ikki qutbga ajratmoqdami?",
      articleType: "NEWS",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: true,
      isEditorsPick: true,
      isAuthorColumn: false,
      categorySlug: "texnologiya",
      authorId: cyberAuthor.id,
      coverImageUrl: "/images/editorial/cover-tech.svg",
      coverImageAlt: "Sun’iy intellekt va yarimo‘tkazgich texnologiyalari",
      coverImageCaption: "Global chip ta’minoti va AI hisoblash markazlari",
      viewCount: 9840,
      publishedAt: hoursAgo(14),
      tags: ["suniy-intellekt", "global-iqtisodiyot", "raqamli-suverenitet"],
      contentHtml: `
        <p>So‘nggi xalqaro hisobotlarga ko‘ra, yuqori unumli grafik protsessorlar va litografiya uskunalari ustidagi nazorat XXI asrning yangi strategik resursiga aylandi. Yirik iqtisodiyotlar mahalliy chip ishlab chiqarishni subsidiyalash uchun yuzlab milliard dollar ajratmoqda.</p>
        <p>Markaziy Osiyo va rivojlanayotgan bozorlar uchun esa asosiy vazifa — suveren ma’lumot markazlari, toza energiya manbalari va mahalliy muhandislik kadrlarini tayyorlash orqali ushbu ekotizimda munosib o‘rin egallashdir.</p>
      `,
    },
    {
      title: "Global inflyatsiya bosimi ostida markaziy banklarning oltin zaxiralari strategiyasi",
      slug: "markaziy-banklarning-oltin-zaxiralari-strategiyasi",
      excerpt:
        "Rivojlanayotgan bozorlar valyuta xavflarini kamaytirish uchun nega oltin va diversifikatsiyalangan aktivlarga yuzlanmoqda?",
      articleType: "NEWS",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: false,
      isEditorsPick: false,
      isAuthorColumn: false,
      categorySlug: "iqtisodiyot",
      authorId: editorAuthor.id,
      coverImageUrl: "/images/editorial/cover-economy.svg",
      coverImageAlt: "Global bozorlar va oltin zaxiralari tahlili",
      coverImageCaption: "Global moliyaviy zaxiralar dinamikasi",
      viewCount: 8420,
      publishedAt: hoursAgo(20),
      tags: ["global-iqtisodiyot", "energetika"],
      contentHtml: `
        <p>Jahon moliya bozorlarida foiz stavkalarining uzoq vaqt yuqori saqlanib qolishi va geosiyosiy noaniqliklar fonida markaziy banklarning oltin xarid qilish hajmi rekord darajaga yaqinlashdi.</p>
        <p>Iqtisodchilar ta’kidlashicha, zaxiralarni diversifikatsiya qilish milliy valyutalar barqarorligini ta’minlash va tashqi moliyaviy shoklarga chidamlilikni oshirishda asosiy vosita bo‘lib xizmat qilmoqda.</p>
      `,
    },
    {
      title: "Yevropa xavfsizlik arxitekturasida yangi muzokara formatlari shakllanmoqda",
      slug: "yevropa-xavfsizlik-arxitekturasida-yangi-muzokara-formatlari",
      excerpt:
        "Qit’adagi diplomatik doiralar mudofaa xarajatlari, energetik mustaqillik va mintaqaviy hamkorlikning yangi mezonlarini muhokama qilmoqda.",
      articleType: "NEWS",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: false,
      isEditorsPick: false,
      isAuthorColumn: false,
      categorySlug: "dunyo",
      authorId: editorAuthor.id,
      coverImageUrl: "/images/editorial/cover-world.svg",
      coverImageAlt: "Xalqaro sammit va diplomatik muzokaralar",
      coverImageCaption: "Xalqaro diplomatik maslahatlashuvlar",
      viewCount: 7190,
      publishedAt: hoursAgo(28),
      tags: ["diplomatiya", "geosiyosat"],
      contentHtml: `
        <p>Bryussel va Vena shaharlarida bo‘lib o‘tgan yopiq diplomatik maslahatlashuvlarda qit’a xavfsizligi, chegara nazorati va strategik energetika zaxiralarini muvofiqlashtirish masalalari markazda bo‘ldi.</p>
        <p>Tahlilchilar kelgusi yil diplomatik kun tartibi aynan iqtisodiy xavfsizlik va texnologik standartlar atrofida shakllanishini prognoz qilmoqda.</p>
      `,
    },
    {
      title: "Davlat boshqaruvida institutsional islohotlar va shaffoflik mezonlari",
      slug: "davlat-boshqaruvida-institutsional-islohotlar",
      excerpt:
        "Zamonaviy siyosiy tizimlarda hisobdorlik, mustaqil sud hokimiyati va raqamli davlat xizmatlarining samaradorligi.",
      articleType: "ANALYSIS",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: false,
      isEditorsPick: false,
      isAuthorColumn: false,
      categorySlug: "siyosat",
      authorId: chiefAuthor.id,
      coverImageUrl: "/images/editorial/cover-politics.svg",
      coverImageAlt: "Siyosiy institutlar va boshqaruv tahlili",
      coverImageCaption: "Institutsional boshqaruv tahlili",
      viewCount: 6510,
      publishedAt: hoursAgo(36),
      tags: ["strategik-tahlil", "markaziy-osiyo"],
      contentHtml: `
        <p>Har qanday uzoq muddatli islohot dasturining muvaffaqiyati qabul qilingan qonunlar soni bilan emas, balki institutlarning mustaqilligi va qaror qabul qilish jarayonidagi shaffoflik bilan o‘lchanadi.</p>
        <p>Raqamli boshqaruv mexanizmlari korrupsiya xavflarini kamaytirishda muhim rol o‘ynasa-da, jamoatchilik nazorati va erkin matbuot institutsional muvozanatning ajralmas tayanchi bo‘lib qoladi.</p>
      `,
    },
    {
      title: "Buyuk Ipak yo‘lidan raqamli koridorlargacha: Tarixiy uzviylik tahlili",
      slug: "buyuk-ipak-yolidan-raqamli-koridorlargacha",
      excerpt:
        "Qadimgi savdo va ilm-fan markazlarining tarixiy tajribasi bugungi mintaqaviy hamkorlik modellari uchun qanday saboq beradi?",
      articleType: "OPINION",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: false,
      isEditorsPick: true,
      isAuthorColumn: true,
      categorySlug: "tahlil",
      authorId: chiefAuthor.id,
      coverImageUrl: "/images/editorial/cover-history.svg",
      coverImageAlt: "Tarixiy va strategik tahlil",
      coverImageCaption: "TURAN MEDYA | MUALLIF QALAMIDAN — Tarix va strategiya",
      viewCount: 9320,
      publishedAt: hoursAgo(44),
      tags: ["tarix", "yevroosiyo", "strategik-tahlil"],
      contentHtml: `
        <p>Samarqand, Buxoro va Xorazm shaharlari tarixan nafaqat karvonlar to‘xtaydigan maskan, balki Sharq va G‘arb ilmiy tafakkuri uchrashgan global markazlar bo‘lgan. O‘sha davrning asosiy sabog‘i shundaki, ochiqlik va ilmiy almashinuv har doim yopiq izolyatsiyadan ustun kelgan.</p>
        <p>Bugun optik tolali aloqa liniyalari, transmilliy energetika tarmoqlari va ilmiy hamkorlik dasturlari o‘sha tarixiy uzviylikning zamonaviy ko‘rinishidir.</p>
      `,
    },
    {
      title: "Global energetika transformatsiyasi va yashil texnologiyalar hamkorligi (Hamkorlik materiali)",
      slug: "global-energetika-transformatsiyasi-hamkorlik-materiali",
      excerpt:
        "Qayta tiklanuvchi energiya loyihalari va xalqaro investitsiya fondlari o‘rtasidagi yangi moliyalashtirish mexanizmlari haqida sharh.",
      articleType: "SPONSORED",
      status: "PUBLISHED",
      isFeatured: false,
      isBreaking: false,
      isEditorsPick: false,
      isAuthorColumn: false,
      categorySlug: "iqtisodiyot",
      authorId: editorAuthor.id,
      coverImageUrl: "/images/editorial/cover-economy.svg",
      coverImageAlt: "Energetika transformatsiyasi hamkorlik sharhi",
      coverImageCaption: "Homiylik asosidagi maxsus tahliliy material",
      viewCount: 3120,
      publishedAt: hoursAgo(52),
      tags: ["energetika", "global-iqtisodiyot"],
      contentHtml: `
        <p><em>Eslatma: Ushbu material hamkorlik dasturi doirasida tayyorlangan. TURAN MEDYA tahririyati shaffoflik tamoyillariga muvofiq homiylik materiallarini mustaqil jurnalistik yangiliklardan aniq ajratib ko‘rsatadi.</em></p>
        <p>Yangi avlod quyosh va shamol elektr stansiyalarini barpo etish bo‘yicha xalqaro konsorsiumlar Markaziy Osiyo bozorida uzoq muddatli yashil obligatsiyalar mexanizmini kengaytirmoqda.</p>
      `,
    },
  ];

  for (const item of seedArticles) {
    const categoryId = catMap.get(item.categorySlug)!;
    const existing = await prisma.article.findUnique({ where: { slug: item.slug } });
    if (existing) continue;

    const created = await prisma.article.create({
      data: {
        title: item.title,
        slug: item.slug,
        excerpt: item.excerpt,
        contentHtml: item.contentHtml.trim(),
        coverImageUrl: item.coverImageUrl,
        coverImageAlt: item.coverImageAlt,
        coverImageCaption: item.coverImageCaption,
        articleType: item.articleType,
        status: item.status,
        isFeatured: item.isFeatured,
        isBreaking: item.isBreaking,
        isEditorsPick: item.isEditorsPick,
        isAuthorColumn: item.isAuthorColumn,
        readingTimeMinutes: Math.max(2, Math.ceil(item.contentHtml.split(/\s+/).length / 180)),
        viewCount: item.viewCount,
        seoTitle: item.title,
        seoDescription: item.excerpt,
        sourcesJson: JSON.stringify([
          { label: "TURAN MEDYA Tahririyat arxivi", url: "https://turanmedya.uz" },
        ]),
        categoryId,
        authorId: item.authorId,
        createdByUserId: superAdmin.id,
        publishedAt: item.publishedAt,
      },
    });

    for (const tagSlug of item.tags) {
      const tagId = tagMap.get(tagSlug);
      if (tagId) {
        await prisma.articleTag.create({
          data: { articleId: created.id, tagId },
        });
      }
    }

    await prisma.articleRevision.create({
      data: {
        articleId: created.id,
        revisionNumber: 1,
        title: created.title,
        excerpt: created.excerpt,
        contentHtml: created.contentHtml,
        changeSummary: "Dastlabki tahririy nashr",
        editedByUserId: superAdmin.id,
      },
    });
  }

  // 9. Seed sample draft & scheduled article for dashboard completeness
  const draftSlug = "markaziy-osiyoda-suv-diplomatiyasi-qoralama";
  if (!(await prisma.article.findUnique({ where: { slug: draftSlug } }))) {
    await prisma.article.create({
      data: {
        title: "Markaziy Osiyoda suv diplomatiyasi va iqlim xavfsizligi: Kelgusi o‘n yillik ssenariylari",
        slug: draftSlug,
        excerpt: "Transchegaraviy suv resurslarini boshqarishda sun’iy intellekt monitoringi va mintaqaviy bitimlar.",
        contentHtml: "<p>Ushbu maqola hozirda tahririyat tomonidan qo‘shimcha statistik ma’lumotlar bilan boyitilmoqda.</p>",
        articleType: "ANALYSIS",
        status: "DRAFT",
        categoryId: catMap.get("diplomatiya")!,
        authorId: chiefAuthor.id,
        createdByUserId: superAdmin.id,
        readingTimeMinutes: 4,
      },
    });
  }

  const scheduledSlug = "kvant-kriptografiyasi-va-bank-tizimlari-kelajagi";
  if (!(await prisma.article.findUnique({ where: { slug: scheduledSlug } }))) {
    const future = new Date(Date.now() + 48 * 3600 * 1000);
    const schedArticle = await prisma.article.create({
      data: {
        title: "Kvant kriptografiyasi va global bank tizimlarining ertangi xavfsizligi",
        slug: scheduledSlug,
        excerpt: "Post-kvant shifrlash standartlariga o‘tish moliyaviy tashkilotlardan qanday texnik tayyorgarlikni talab qiladi?",
        contentHtml: "<p>Post-kvant algoritmlar NIST standartlari asosida bank tizimlariga joriy etilmoqda.</p>",
        articleType: "ANALYSIS",
        status: "SCHEDULED",
        scheduledFor: future,
        categoryId: catMap.get("kiberxavfsizlik")!,
        authorId: cyberAuthor.id,
        createdByUserId: editorUser.id,
        readingTimeMinutes: 5,
      },
    });
    await prisma.scheduledPublication.create({
      data: {
        articleId: schedArticle.id,
        publishAt: future,
        status: "PENDING",
      },
    });
  }

  // 10. Seed sample comments & newsletter subscribers
  const featured = await prisma.article.findUnique({
    where: { slug: "orta-koridor-va-yangi-geoiqtisodiy-arxitektura" },
  });
  if (featured && (await prisma.comment.count()) === 0) {
    await prisma.comment.createMany({
      data: [
        {
          articleId: featured.id,
          authorName: "Javohir Karimov",
          authorEmail: "javohir@example.uz",
          body: "O‘rta koridor bo‘yicha juda asosli va chuqur tahlil. Bojxona raqamlashtirilishi haqiqatan ham hal qiluvchi omil.",
          status: "APPROVED",
          spamScore: 0,
        },
        {
          articleId: featured.id,
          authorName: "Malika Azizova",
          authorEmail: "malika@example.uz",
          body: "Keyingi maqolalarda Kaspiy portlarining o‘tkazuvchanlik quvvati haqida ham batafsil raqamlar berilsa foydali bo‘lar edi.",
          status: "PENDING",
          spamScore: 0,
        },
      ],
    });
  }

  if ((await prisma.newsletterSubscriber.count()) === 0) {
    await prisma.newsletterSubscriber.createMany({
      data: [
        {
          email: "obunachi1@example.uz",
          name: "Azizbek Rahimov",
          status: "ACTIVE",
          unsubscribeToken: generateSecureToken(16),
          source: "homepage",
        },
        {
          email: "tahlilchi@example.uz",
          name: "Kamola Usmonova",
          status: "ACTIVE",
          unsubscribeToken: generateSecureToken(16),
          source: "author-column",
        },
      ],
    });
  }

  if ((await prisma.auditLog.count()) === 0) {
    await prisma.auditLog.create({
      data: {
        userId: superAdmin.id,
        action: "SYSTEM_BOOTSTRAP_SEED",
        resourceType: "system",
        detailsJson: JSON.stringify({ message: "TURAN MEDYA platformasi boshlang‘ich ma’lumotlar bilan ishga tushirildi" }),
      },
    });
  }

  console.log("Seed completed successfully!");
  console.log(`Super Admin: ${adminEmail} | Password: ${adminPass}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
