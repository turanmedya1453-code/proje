import type { Lang } from "./i18n";

export interface LocalizedArticleFields {
  title: string;
  excerpt: string;
  contentHtml?: string;
  coverImageCaption?: string;
}

const ARTICLE_TRANSLATIONS: Record<string, Partial<Record<Lang, LocalizedArticleFields>>> = {};

export function translateArticleFields(
  slug: string,
  original: { title: string; excerpt: string; contentHtml?: string; coverImageCaption?: string },
  lang: Lang
): { title: string; excerpt: string; contentHtml: string; coverImageCaption: string } {
  const tr = ARTICLE_TRANSLATIONS[slug]?.[lang];
  return {
    title: tr?.title ?? original.title,
    excerpt: tr?.excerpt ?? original.excerpt,
    contentHtml: tr?.contentHtml ?? original.contentHtml ?? "",
    coverImageCaption: tr?.coverImageCaption ?? original.coverImageCaption ?? "",
  };
}

const TICKER_TRANSLATIONS: Record<string, Partial<Record<Lang, string>>> = {};

export function translateTickerText(slug: string | undefined, fallbackText: string, lang: Lang): string {
  if (!slug || lang === "uz") return fallbackText;
  return TICKER_TRANSLATIONS[slug]?.[lang] ?? fallbackText;
}

const AUTHOR_TRANSLATIONS: Record<string, Partial<Record<Lang, { title: string; bio: string }>>> = {
  "amirbek-turoniy": {
    tr: {
      title: "TURAN MEDYA kurucusu, genel yayın yönetmeni ve jeopolitik analist",
      bio: "Uluslararası ilişkiler, Avrasya jeopolitiği, dijital egemenlik ve stratejik tarih üzerine bağımsız araştırmacı ve yazar. 15 yılı aşkın süredir küresel diplomasi ve jeoekonomik süreçleri analiz etmektedir.",
    },
    ru: {
      title: "Основатель TURAN MEDYA, главный редактор и геополитический аналитик",
      bio: "Независимый исследователь и публицист по вопросам международных отношений, евразийской геополитики, цифрового суверенитета и стратегической истории. Более 15 лет освещает глобальную дипломатию и геоэкономику.",
    },
    en: {
      title: "Founder of TURAN MEDYA, Editor-in-Chief & Geopolitical Analyst",
      bio: "Independent researcher and columnist focusing on international relations, Eurasian geopolitics, digital sovereignty, and strategic history with over 15 years covering global diplomacy.",
    },
  },
  "dilnoza-qosimova": {
    tr: {
      title: "Uluslararası Ekonomi ve Diplomasi Editörü",
      bio: "Küresel ticaret koridorları, enerji diplomasisi ve Orta Asya ekonomik entegrasyonu konularında uzmanlaşmış analist.",
    },
    ru: {
      title: "Главный редактор отдела международной экономики и дипломатии",
      bio: "Аналитик, специализирующийся на глобальных торговых коридорах, энергетической дипломатии и экономической интеграции Центральной Азии.",
    },
    en: {
      title: "Senior Editor, International Economy & Diplomacy",
      bio: "Analyst specializing in global trade corridors, energy diplomacy, and Central Asian economic integration.",
    },
  },
  "sardorbek-alimov": {
    tr: {
      title: "Siber Güvenlik ve Yapay Zekâ Kıdemli Yorumcusu",
      bio: "Siber savunma, dijital diplomasi, yapay zekâ yönetişimi ve kritik altyapı güvenliği alanlarında yazar.",
    },
    ru: {
      title: "Старший обозреватель по кибербезопасности и искусственному интеллекту",
      bio: "Автор материалов о киберобороне, цифровой дипломатии, управлении ИИ и безопасности критической инфраструктуры.",
    },
    en: {
      title: "Senior Commentator on Cybersecurity & Artificial Intelligence",
      bio: "Author focusing on cyber defense, digital diplomacy, AI governance, and critical infrastructure resilience.",
    },
  },
};

export function translateAuthorProfile(
  slug: string,
  original: { title: string; bio?: string },
  lang: Lang
): { title: string; bio: string } {
  const tr = AUTHOR_TRANSLATIONS[slug]?.[lang];
  return {
    title: tr?.title ?? original.title,
    bio: tr?.bio ?? original.bio ?? "",
  };
}

export type LegalSlug =
  | "cookie-policy"
  | "terms"
  | "disclaimer"
  | "privacy"
  | "editorial-principles"
  | "corrections";

export interface LegalPageDict {
  eyebrow: string;
  title: string;
  updatedAtLabel: string;
  updatedDate: string;
  paragraphs: string[];
  sections?: { heading: string; paragraphs?: string[]; items?: string[] }[];
}

export const LEGAL_PAGES: Record<LegalSlug, Record<Lang, LegalPageDict>> = {
  "cookie-policy": {
    uz: {
      eyebrow: "HUQUQIY HUJJAT",
      title: "Cookie siyosati",
      updatedAtLabel: "Oxirgi yangilanish:",
      updatedDate: "2026-yil, Dekabr",
      paragraphs: [
        "TURAN MEDYA platformasi saytning xavfsiz va barqaror ishlashini ta’minlash uchun minimal zaruriy cookie fayllari va brauzer xotirasidan foydalanadi.",
      ],
      sections: [
        {
          heading: "Cookie turlari",
          items: [
            "Zaruriy xavfsizlik cookielari: Administrator sessiyalari uchun HttpOnly, SameSite=Lax va Secure parametrlariga ega himoyalangan sessiya cookielari.",
            "Interfeys sozlamalari: Foydalanuvchi tanlagan til va Yorug‘/Tungi mavzu holatini eslab qolish uchun mahalliy xotira.",
          ],
        },
        {
          heading: "Reklama va uchinchi tomon cookielari (Google AdSense)",
          paragraphs: [
            "Saytimizda reklama joylashtirish faollashtirilganda Google kabi uchinchi tomon provayderlar foydalanuvchilarning ushbu saytga yoki boshqa saytlarga avvalgi tashriflari asosida e’lonlar ko‘rsatish uchun cookie fayllaridan foydalanishi mumkin.",
            "Foydalanuvchilar Google Reklamalar sozlamalari (https://adssettings.google.com) yoki www.aboutads.info sahifasi orqali shaxsiylashtirilgan reklamadan istalgan vaqtda voz kechishlari mumkin.",
          ],
        },
      ],
    },
    tr: {
      eyebrow: "HUKUKİ BELGE",
      title: "Çerez Politikası",
      updatedAtLabel: "Son güncelleme:",
      updatedDate: "Aralık 2026",
      paragraphs: [
        "TURAN MEDYA platformu, sitenin güvenli ve kararlı çalışmasını sağlamak için yalnızca zorunlu asgari çerezleri ve tarayıcı yerel belleğini kullanır.",
      ],
      sections: [
        {
          heading: "Çerez Türleri",
          items: [
            "Zorunlu güvenlik çerezleri: Yönetici oturumları için HttpOnly, SameSite=Lax ve Secure parametrelerine sahip korumalı oturum çerezleri.",
            "Arayüz tercihleri: Kullanıcının seçtiği dil ve Açık/Karanlık tema durumunu hatırlamak için yerel depolama.",
          ],
        },
        {
          heading: "Reklam ve Üçüncü Taraf Çerezleri (Google AdSense)",
          paragraphs: [
            "Sitemizde reklam yayını etkinleştirildiğinde, Google dahil üçüncü taraf reklam sağlayıcılar; kullanıcıların bu siteye veya diğer web sitelerine yaptığı önceki ziyaretlere dayalı reklamlar sunmak için çerezler kullanabilir.",
            "Kullanıcılar, Google Reklam Ayarları (https://adssettings.google.com) veya www.aboutads.info üzerinden kişiselleştirilmiş reklamları diledikleri zaman devre dışı bırakabilirler.",
          ],
        },
      ],
    },
    ru: {
      eyebrow: "ПРАВОВОЙ ДОКУМЕНТ",
      title: "Политика Cookie",
      updatedAtLabel: "Последнее обновление:",
      updatedDate: "Декабрь 2026",
      paragraphs: [
        "Платформа TURAN MEDYA использует только минимально необходимые файлы cookie и локальное хранилище браузера для обеспечения безопасной и стабильной работы сайта.",
      ],
      sections: [
        {
          heading: "Типы файлов cookie",
          items: [
            "Обязательные cookie безопасности: защищённые сессионные cookie с параметрами HttpOnly, SameSite=Lax и Secure для сессий администраторов.",
            "Настройки интерфейса: сохранение выбранного пользователем языка и светлой/тёмной темы.",
          ],
        },
        {
          heading: "Рекламные и сторонние файлы cookie (Google AdSense)",
          paragraphs: [
            "При включении показа рекламы сторонние поставщики, включая Google, могут использовать файлы cookie для показа объявлений с учётом предыдущих посещений этого или других веб-сайтов.",
            "Пользователи могут в любой момент отключить персонализированную рекламу в Настройках рекламы Google (https://adssettings.google.com) или на сайте www.aboutads.info.",
          ],
        },
      ],
    },
    en: {
      eyebrow: "LEGAL DOCUMENT",
      title: "Cookie Policy",
      updatedAtLabel: "Last updated:",
      updatedDate: "December 2026",
      paragraphs: [
        "TURAN MEDYA uses only minimal essential cookies and browser storage required to ensure the security and stability of the platform.",
      ],
      sections: [
        {
          heading: "Types of Cookies",
          items: [
            "Essential security cookies: protected session cookies with HttpOnly, SameSite=Lax, and Secure attributes for administrator sessions.",
            "Interface preferences: storing the user's selected language and Light/Dark theme state.",
          ],
        },
        {
          heading: "Advertising and Third-Party Cookies (Google AdSense)",
          paragraphs: [
            "When advertising is enabled on this site, third-party vendors, including Google, may use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet.",
            "Users may opt out of personalized advertising at any time by visiting Google Ads Settings (https://adssettings.google.com) or www.aboutads.info.",
          ],
        },
      ],
    },
  },
  terms: {
    uz: {
      eyebrow: "HUQUQIY HUJJAT",
      title: "Foydalanish shartlari",
      updatedAtLabel: "Oxirgi yangilanish:",
      updatedDate: "2026-yil, Dekabr",
      paragraphs: ["TURAN MEDYA veb-saytidan foydalanish orqali siz quyidagi shartlarga rozilik bildirasiz."],
      sections: [
        {
          heading: "1. Intellektual mulk",
          paragraphs: [
            "Saytda joylashtirilgan barcha original maqolalar, tahlillar, mualliflik esselari va brend elementlari mualliflik huquqi bilan himoyalangan. Materiallardan iqtibos keltirishda faol manba havolasi ko‘rsatilishi shart.",
          ],
        },
        {
          heading: "2. Izohlar va foydalanuvchi xulq-atvori",
          paragraphs: [
            "Haqorat, nafrat uyg‘otish, dezinformatsiya, spam yoki zararli havolalarni joylashtirish qat’iyan taqiqlanadi. Tahririyat bunday izohlarni rad etish va foydalanuvchini bloklash huquqini o‘zida saqlab qoladi.",
          ],
        },
      ],
    },
    tr: {
      eyebrow: "HUKUKİ BELGE",
      title: "Kullanım Koşulları",
      updatedAtLabel: "Son güncelleme:",
      updatedDate: "Aralık 2026",
      paragraphs: ["TURAN MEDYA web sitesini kullanarak aşağıdaki koşulları kabul etmiş sayılırsınız."],
      sections: [
        {
          heading: "1. Fikri Mülkiyet",
          paragraphs: [
            "Sitede yer alan tüm özgün makaleler, analizler, köşe yazıları ve marka unsurları telif hakkıyla korunmaktadır. İçeriklerden alıntı yapılırken aktif kaynak bağlantısı belirtilmesi zorunludur.",
          ],
        },
        {
          heading: "2. Yorumlar ve Kullanıcı Davranışı",
          paragraphs: [
            "Hakaret, nefret söylemi, dezenformasyon, spam veya zararlı bağlantı paylaşımı kesinlikle yasaktır. Editörlük bu tür yorumları reddetme ve kullanıcıyı engelleme hakkını saklı tutar.",
          ],
        },
      ],
    },
    ru: {
      eyebrow: "ПРАВОВОЙ ДОКУМЕНТ",
      title: "Условия использования",
      updatedAtLabel: "Последнее обновление:",
      updatedDate: "Декабрь 2026",
      paragraphs: ["Используя веб-сайт TURAN MEDYA, вы соглашаетесь с приведёнными ниже условиями."],
      sections: [
        {
          heading: "1. Интеллектуальная собственность",
          paragraphs: [
            "Все оригинальные статьи, аналитика, авторские эссе и элементы бренда защищены авторским правом. При цитировании материалов обязательна активная ссылка на источник.",
          ],
        },
        {
          heading: "2. Комментарии и поведение пользователей",
          paragraphs: [
            "Оскорбления, разжигание ненависти, дезинформация, спам и вредоносные ссылки строго запрещены. Редакция оставляет за собой право отклонять такие комментарии и блокировать нарушителей.",
          ],
        },
      ],
    },
    en: {
      eyebrow: "LEGAL DOCUMENT",
      title: "Terms of Use",
      updatedAtLabel: "Last updated:",
      updatedDate: "December 2026",
      paragraphs: ["By using the TURAN MEDYA website, you agree to the following terms."],
      sections: [
        {
          heading: "1. Intellectual Property",
          paragraphs: [
            "All original articles, analyses, essays, and brand assets published on this site are protected by copyright. Active attribution to the source is required when quoting materials.",
          ],
        },
        {
          heading: "2. Comments and User Conduct",
          paragraphs: [
            "Harassment, hate speech, disinformation, spam, or malicious links are strictly prohibited. The editorial team reserves the right to reject such comments and block abusive users.",
          ],
        },
      ],
    },
  },
  disclaimer: {
    uz: {
      eyebrow: "HUQUQIY HUJJAT",
      title: "Javobgarlikdan voz kechish bayonoti",
      updatedAtLabel: "Oxirgi yangilanish:",
      updatedDate: "2026-yil, Dekabr",
      paragraphs: [
        "TURAN MEDYA platformasida chop etilgan barcha tahlillar, sharhlar va mualliflik maqolalari faqat axborot va intellektual muhokama maqsadlarida taqdim etiladi.",
        "Iqtisodiyot, bozorlar va kiberxavfsizlikka oid materiallar investitsion, moliyaviy yoki yuridik maslahat hisoblanmaydi. Mualliflik ruknidagi shaxsiy fikrlar faqat tegishli muallifning pozitsiyasini aks ettiradi.",
      ],
    },
    tr: {
      eyebrow: "HUKUKİ BELGE",
      title: "Sorumluluk Reddi Beyanı",
      updatedAtLabel: "Son güncelleme:",
      updatedDate: "Aralık 2026",
      paragraphs: [
        "TURAN MEDYA platformunda yayımlanan tüm analizler, yorumlar ve köşe yazıları yalnızca bilgilendirme ve entelektüel tartışma amacıyla sunulmaktadır.",
        "Ekonomi, piyasalar ve siber güvenliğe ilişkin içerikler yatırım, finans veya hukuk danışmanlığı niteliği taşımaz. Kişisel görüşler yalnızca ilgili yazarın kendi bakış açısını yansıtır.",
      ],
    },
    ru: {
      eyebrow: "ПРАВОВОЙ ДОКУМЕНТ",
      title: "Отказ от ответственности",
      updatedAtLabel: "Последнее обновление:",
      updatedDate: "Декабрь 2026",
      paragraphs: [
        "Все аналитические материалы, обзоры и авторские статьи на платформе TURAN MEDYA представлены исключительно в информационных и дискуссионных целях.",
        "Материалы об экономике, рынках и кибербезопасности не являются инвестиционной, финансовой или юридической рекомендацией. Личные мнения отражают исключительно позицию соответствующего автора.",
      ],
    },
    en: {
      eyebrow: "LEGAL DOCUMENT",
      title: "Disclaimer",
      updatedAtLabel: "Last updated:",
      updatedDate: "December 2026",
      paragraphs: [
        "All analyses, commentaries, and author columns published on TURAN MEDYA are provided solely for informational and intellectual discussion purposes.",
        "Content covering economics, markets, and cybersecurity does not constitute investment, financial, or legal advice. Opinion articles reflect solely the views of their respective authors.",
      ],
    },
  },
  privacy: {
    uz: {
      eyebrow: "HUQUQIY HUJJAT",
      title: "Maxfiylik siyosati",
      updatedAtLabel: "Oxirgi yangilanish:",
      updatedDate: "2026-yil, Dekabr",
      paragraphs: [
        "TURAN MEDYA foydalanuvchilarning shaxsiy ma’lumotlarini himoya qilishga ustuvor ahamiyat beradi. Ushbu siyosat saytga tashrif buyurganingizda, izoh qoldirganingizda, murojaat yuborganingizda yoki xabarnomaga obuna bo‘lganingizda qanday ma’lumotlar qayta ishlanishini tushuntiradi.",
      ],
      sections: [
        {
          heading: "1. Yig‘iladigan ma’lumotlar",
          items: [
            "Newsletter obunasi va aloqa shakli orqali ixtiyoriy kiritilgan ism va email manzili;",
            "Spam va suiste’molchilikdan himoya qilish maqsadida izoh yuborishda IP manzilning bir tomonlama kriptografik xeshi;",
            "Trafik tahlili va xavfsizlik doirasida (KVKK qoidalariga muvofiq): IP manzil, umumiy joylashuv (davlat, hudud, shahar), qurilma turi, brauzer, operatsion tizim, tashrif vaqti, ko‘rilgan sahifalar va sahifada bo‘lish davomiyligi (DNT/opt-out yoqilgan foydalanuvchilar kuzatilmaydi);",
            "Reklama xizmatlari (masalan, Google AdSense) yoqilganda reklama sifatini ta’minlash va mos e’lonlarni ko‘rsatish uchun zarur texnik cookie ma’lumotlari;",
            "Tizim xavfsizligi va diagnostika uchun texnik jurnal yozuvlari.",
          ],
        },
        {
          heading: "2. Ma’lumotlardan foydalanish va himoya",
          paragraphs: [
            "Shaxsiy ma’lumotlar uchinchi shaxslarga sotilmaydi. Barcha ma’lumotlar shifrlangan kanallar (HTTPS), qat’iy kirish nazorati (RBAC) va minimal ruxsatlar tamoyili asosida saqlanadi.",
          ],
        },
        {
          heading: "3. Foydalanuvchi huquqlari",
          paragraphs: [
            "Siz istalgan vaqtda newsletter xatlaridagi “Obunani bekor qilish” havolasi orqali yoki tahririyatga murojaat qilib ma’lumotlaringizni o‘chirishni talab qilishingiz mumkin.",
          ],
        },
      ],
    },
    tr: {
      eyebrow: "HUKUKİ BELGE",
      title: "Gizlilik Politikası",
      updatedAtLabel: "Son güncelleme:",
      updatedDate: "Aralık 2026",
      paragraphs: [
        "TURAN MEDYA, kullanıcıların kişisel verilerinin korunmasına öncelik verir. Bu politika; siteyi ziyaret ettiğinizde, yorum yaptığınızda, iletişim formu gönderdiğinizde veya bültene abone olduğunuzda hangi verilerin işlendiğini açıklar.",
      ],
      sections: [
        {
          heading: "1. Toplanan Veriler",
          items: [
            "Bülten aboneliği ve iletişim formu aracılığıyla gönüllü olarak girilen ad ve e-posta adresi;",
            "Spam ve kötüye kullanıma karşı koruma amacıyla yorum gönderiminde IP adresinin tek yönlü kriptografik özeti;",
            "KVKK kapsamında trafik analizi ve güvenlik amacıyla: IP adresi, genel konum bilgisi (ülke, bölge, şehir), cihaz türü, tarayıcı, işletim sistemi, ziyaret tarihi/saati, görüntülenen sayfalar ve sitede geçirilen süre (DNT veya opt-out tercihinde bulunan kullanıcılar izlenmez);",
            "Reklam hizmetleri (örneğin Google AdSense) etkinleştirildiğinde reklam sunumu ve ölçümü için kullanılan teknik çerez verileri;",
            "Sistem güvenliği ve tanılama için teknik denetim kayıtları.",
          ],
        },
        {
          heading: "2. Veri Kullanımı ve Koruma",
          paragraphs: [
            "Kişisel veriler üçüncü taraflara satılmaz. Tüm veriler şifreli kanallar, sıkı erişim kontrolü (RBAC) ve en az yetki ilkesi doğrultusunda korunur.",
          ],
        },
        {
          heading: "3. Kullanıcı Hakları",
          paragraphs: [
            "İstediğiniz zaman bülten e-postalarındaki abonelikten çıkma bağlantısıyla veya editörlüğe başvurarak verilerinizin silinmesini talep edebilirsiniz.",
          ],
        },
      ],
    },
    ru: {
      eyebrow: "ПРАВОВОЙ ДОКУМЕНТ",
      title: "Политика конфиденциальности",
      updatedAtLabel: "Последнее обновление:",
      updatedDate: "Декабрь 2026",
      paragraphs: [
        "TURAN MEDYA уделяет первостепенное внимание защите персональных данных пользователей. Настоящая политика объясняет, какие данные обрабатываются при посещении сайта, отправке комментариев, обращений или подписке на рассылку.",
      ],
      sections: [
        {
          heading: "1. Собираемые данные",
          items: [
            "Имя и email, добровольно указанные в форме подписки или обратной связи;",
            "Односторонний криптографический хэш IP-адреса при отправке комментария для защиты от спама;",
            "В рамках аналитики и безопасности (KVKK): IP-адрес, общие данные геолокации (страна, регион, город), тип устройства, браузер, ОС, дата/время, просмотренные страницы и длительность визита (сигналы DNT и отказ полностью соблюдаются);",
            "Технические файлы cookie рекламных сервисов (например, Google AdSense) при включённом показе рекламы;",
            "Технические журналы безопасности и диагностики.",
          ],
        },
        {
          heading: "2. Использование и защита данных",
          paragraphs: [
            "Персональные данные не продаются третьим лицам. Все данные защищены шифрованием, строгим контролем доступа (RBAC) и принципом минимальных привилегий.",
          ],
        },
        {
          heading: "3. Права пользователей",
          paragraphs: [
            "Вы можете в любой момент отписаться от рассылки или запросить удаление ваших данных через редакцию.",
          ],
        },
      ],
    },
    en: {
      eyebrow: "LEGAL DOCUMENT",
      title: "Privacy Policy",
      updatedAtLabel: "Last updated:",
      updatedDate: "December 2026",
      paragraphs: [
        "TURAN MEDYA prioritizes protecting user privacy. This policy explains what data is processed when you visit the site, submit comments, contact the editorial team, or subscribe to the newsletter.",
      ],
      sections: [
        {
          heading: "1. Information We Collect",
          items: [
            "Name and email address voluntarily submitted via newsletter subscription or contact forms;",
            "A one-way cryptographic hash of the IP address when submitting comments for anti-spam protection;",
            "For KVKK-compliant traffic analytics and security: IP address, general location (country, region, city), device type, browser, OS, timestamp, pages viewed, and visit duration (DNT and opt-out signals are strictly respected);",
            "Technical cookie data used by advertising partners (such as Google AdSense) when ad serving is enabled;",
            "Technical audit logs for platform security and diagnostics.",
          ],
        },
        {
          heading: "2. Data Use and Security",
          paragraphs: [
            "Personal data is never sold to third parties. All records are protected under strict access controls (RBAC) and the principle of least privilege.",
          ],
        },
        {
          heading: "3. User Rights",
          paragraphs: [
            "You may unsubscribe at any time via newsletter links or request deletion of your contact records through the editorial office.",
          ],
        },
      ],
    },
  },
  "editorial-principles": {
    uz: {
      eyebrow: "SHAFFOFLIK STANDARTI",
      title: "Tahririyat tamoyillari",
      updatedAtLabel: "Oxirgi yangilanish:",
      updatedDate: "2026-yil, Dekabr",
      paragraphs: [
        "TURAN MEDYA mustaqil jurnalistika, faktlarni tekshirish va tahririy shaffoflikning xalqaro standartlariga amal qiladi.",
      ],
      sections: [
        {
          heading: "Materiallarni aniq ajratish majburiyati",
          items: [
            "Yangilik — tekshirilgan xabar: kamida ikkita mustaqil manba yoki rasmiy hujjat asosida tayyorlanadi.",
            "Tahlil — tahririyat tahlili: ekspertlar va tahririyat jamoasining strategik, iqtisodiy va geosiyosiy sharhlari.",
            "Shaxsiy fikr — muallifning qarashi, tasdiqlangan yangilik emas.",
            "Homiylik asosidagi materiallar har doim ochiq belgi bilan ajratiladi.",
          ],
        },
      ],
    },
    tr: {
      eyebrow: "ŞEFFAFLIK STANDARDI",
      title: "Yayın İlkeleri",
      updatedAtLabel: "Son güncelleme:",
      updatedDate: "Aralık 2026",
      paragraphs: [
        "TURAN MEDYA, bağımsız gazetecilik, olgu doğrulama ve editöryal şeffaflık konusunda uluslararası standartlara bağlıdır.",
      ],
      sections: [
        {
          heading: "Materyal Türlerini Açıkça Ayırma İlkesi",
          items: [
            "Haber — doğrulanmış haberdir: en az iki bağımsız kaynak veya resmî belgeye dayanır.",
            "Analiz — editöryal analizdir: uzmanların ve yayın ekibinin stratejik, ekonomik ve jeopolitik incelemeleri.",
            "Kişisel görüş — yazarın bakış açısıdır, doğrulanmış haber değildir.",
            "Sponsorlu içerikler her zaman açık etiketle belirtilir.",
          ],
        },
      ],
    },
    ru: {
      eyebrow: "СТАНДАРТ ПРОЗРАЧНОСТИ",
      title: "Редакционные принципы",
      updatedAtLabel: "Последнее обновление:",
      updatedDate: "Декабрь 2026",
      paragraphs: [
        "TURAN MEDYA следует международным стандартам независимой журналистики, проверки фактов и редакционной прозрачности.",
      ],
      sections: [
        {
          heading: "Обязательное разграничение материалов",
          items: [
            "Новость — проверенное сообщение, основанное минимум на двух независимых источниках или официальных документах.",
            "Аналитика — редакционный анализ: стратегические, экономические и геополитические обзоры экспертов и редакции.",
            "Личное мнение — взгляд автора, не подтверждённая новость.",
            "Партнёрские материалы всегда помечаются соответствующим знаком.",
          ],
        },
      ],
    },
    en: {
      eyebrow: "TRANSPARENCY STANDARD",
      title: "Editorial Principles",
      updatedAtLabel: "Last updated:",
      updatedDate: "December 2026",
      paragraphs: [
        "TURAN MEDYA upholds international standards of independent journalism, fact verification, and editorial transparency.",
      ],
      sections: [
        {
          heading: "Clear Separation of Content Types",
          items: [
            "News — verified reporting grounded in at least two independent sources or official records.",
            "Analysis — editorial analysis providing strategic, economic, and geopolitical context.",
            "Opinion — the author's personal view, not verified news.",
            "Sponsored materials are always explicitly labeled.",
          ],
        },
      ],
    },
  },
  corrections: {
    uz: {
      eyebrow: "SHAFFOFLIK STANDARTI",
      title: "Xatolarni tuzatish siyosati",
      updatedAtLabel: "Oxirgi yangilanish:",
      updatedDate: "2026-yil, Dekabr",
      paragraphs: [
        "Aniqlik va ishonch TURAN MEDYA faoliyatining asosiy tayanchidir. Agar e’lon qilingan materialda faktik xatolik aniqlansa, tahririyat uni zudlik bilan va ochiq tarzda tuzatadi.",
      ],
      sections: [
        {
          heading: "Tuzatish tartibi",
          items: [
            "Faktik xato aniqlangan zahoti maqola matni yangilanadi va tahrirlar tarixida qayd etiladi.",
            "Muhim tuzatishlar maqola oxirida sana va tahrir sababi ko‘rsatilgan holda ochiq eslatma bilan beriladi.",
            "Xatolik haqida xabar berish uchun Aloqa sahifasi orqali tahririyatga murojaat qilishingiz mumkin.",
          ],
        },
      ],
    },
    tr: {
      eyebrow: "ŞEFFAFLIK STANDARDI",
      title: "Düzeltme Politikası",
      updatedAtLabel: "Son güncelleme:",
      updatedDate: "Aralık 2026",
      paragraphs: [
        "Doğruluk ve güvenilirlik TURAN MEDYA'nın temel taşıdır. Yayımlanan bir içerikte olgusal hata tespit edilirse editörlük bunu derhâl ve açık biçimde düzeltir.",
      ],
      sections: [
        {
          heading: "Düzeltme Süreci",
          items: [
            "Olgusal hata tespit edildiği anda metin güncellenir ve sürüm geçmişine kaydedilir.",
            "Önemli düzeltmeler, makalenin sonunda tarih ve neden belirtilerek şeffaf biçimde paylaşılır.",
            "Hata bildirimi için İletişim sayfası üzerinden editörlüğe ulaşabilirsiniz.",
          ],
        },
      ],
    },
    ru: {
      eyebrow: "СТАНДАРТ ПРОЗРАЧНОСТИ",
      title: "Политика исправлений",
      updatedAtLabel: "Последнее обновление:",
      updatedDate: "Декабрь 2026",
      paragraphs: [
        "Точность и доверие — основа работы TURAN MEDYA. При обнаружении фактической ошибки редакция оперативно и открыто вносит исправление.",
      ],
      sections: [
        {
          heading: "Порядок исправлений",
          items: [
            "При выявлении фактической ошибки текст обновляется и фиксируется в истории редакций.",
            "Существенные исправления сопровождаются открытым примечанием с датой и причиной правки.",
            "Сообщить об ошибке можно через страницу Контакты.",
          ],
        },
      ],
    },
    en: {
      eyebrow: "TRANSPARENCY STANDARD",
      title: "Corrections Policy",
      updatedAtLabel: "Last updated:",
      updatedDate: "December 2026",
      paragraphs: [
        "Accuracy and public trust are foundational to TURAN MEDYA. When a factual error is identified in published reporting, the editorial team corrects it promptly and transparently.",
      ],
      sections: [
        {
          heading: "Correction Procedure",
          items: [
            "Upon verifying a factual error, the article is updated and logged in the revision history.",
            "Substantive corrections are accompanied by an explicit editor's note stating the date and reason.",
            "Readers may report potential errors via our Contact page.",
          ],
        },
      ],
    },
  },
};
