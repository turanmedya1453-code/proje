export type Lang = "uz" | "tr" | "ru" | "en";

export const SUPPORTED_LANGS: Lang[] = ["uz", "tr", "ru", "en"];

export const LANG_OPTIONS: { code: Lang; short: string; label: string }[] = [
  { code: "uz", short: "UZ", label: "O‘zbekcha" },
  { code: "tr", short: "TR", label: "Türkçe" },
  { code: "ru", short: "RU", label: "Русский" },
  { code: "en", short: "EN", label: "English" },
];

export function normalizeLang(value?: string | null): Lang {
  if (value === "tr" || value === "ru" || value === "en" || value === "uz") {
    return value;
  }
  return "tr";
}

const CATEGORY_TRANSLATIONS: Record<string, Record<Lang, string>> = {
  dunyo: {
    uz: "Dunyo",
    tr: "Dünya",
    ru: "Мир",
    en: "World",
  },
  siyosat: {
    uz: "Siyosat",
    tr: "Siyaset",
    ru: "Политика",
    en: "Politics",
  },
  diplomatiya: {
    uz: "Diplomatiya",
    tr: "Diplomasi",
    ru: "Дипломатия",
    en: "Diplomacy",
  },
  iqtisodiyot: {
    uz: "Iqtisodiyot",
    tr: "Ekonomi",
    ru: "Экономика",
    en: "Economy",
  },
  texnologiya: {
    uz: "Texnologiya",
    tr: "Teknoloji",
    ru: "Технологии",
    en: "Technology",
  },
  kiberxavfsizlik: {
    uz: "Kiberxavfsizlik",
    tr: "Siber Güvenlik",
    ru: "Кибербезопасность",
    en: "Cybersecurity",
  },
  tahlil: {
    uz: "Tahlil",
    tr: "Analiz",
    ru: "Аналитика",
    en: "Analysis",
  },
  "mualliflik-maqolalari": {
    uz: "Mualliflik maqolalari",
    tr: "Köşe Yazıları",
    ru: "Авторские статьи",
    en: "Opinion Columns",
  },
  "tarix-va-strategiya": {
    uz: "Tarix va strategiya",
    tr: "Tarih ve Strateji",
    ru: "История и стратегия",
    en: "History & Strategy",
  },
};

export function translateCategoryName(slug: string, fallbackName: string, lang: Lang): string {
  return CATEGORY_TRANSLATIONS[slug]?.[lang] ?? fallbackName;
}

const MONTHS: Record<Lang, string[]> = {
  uz: [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
  ],
  tr: [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ],
  ru: [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

export function formatLocalizedDate(date: Date | string | null | undefined, lang: Lang = "uz"): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const day = d.getUTCDate();
  const month = MONTHS[lang][d.getUTCMonth()];
  const year = d.getUTCFullYear();
  if (lang === "en") return `${month} ${day}, ${year}`;
  if (lang === "tr") return `${day} ${month} ${year}`;
  if (lang === "ru") return `${day} ${month} ${year}`;
  return `${day} ${month}, ${year}`;
}

export interface Dictionary {
  header: {
    independentMedia: string;
    defaultTagline: string;
    authorColumn: string;
    lightMode: string;
    darkMode: string;
    toggleThemeAria: string;
    openMenuAria: string;
    search: string;
    searchPlaceholder: string;
    searchSubmit: string;
    home: string;
    about: string;
    contact: string;
    games: string;
    breaking: string;
    languageLabel: string;
  };
  footer: {
    defaultDescription: string;
    sectionsTitle: string;
    transparencyTitle: string;
    aboutLink: string;
    editorialPrinciples: string;
    correctionsPolicy: string;
    privacyPolicy: string;
    cookiePolicy: string;
    termsOfUse: string;
    disclaimer: string;
    materialTypesTitle: string;
    materialTypesNotice: string;
    archiveSearch: string;
    contactPage: string;
    copyrightLine: string;
  };
  home: {
    featuredBadge: string;
    readMinutes: string;
    latestNews: string;
    all: string;
    rating: string;
    mostRead: string;
    viewsSuffix: string;
    authorBannerLabel: string;
    authorBannerTitle: string;
    authorBannerDesc: string;
    chiefAuthor: string;
    authorProfileLink: string;
    personalOpinionBadge: string;
    minuteShort: string;
    readAllColumns: string;
    editorsPick: string;
    editorsPickAccent: string;
    worldPolitics: string;
    diplomacyTitle: string;
    economyTitle: string;
    techTitle: string;
    cyberTitle: string;
    analysisTitle: string;
    analysisAccent: string;
  };
  badges: {
    NEWS: { label: string; description: string };
    ANALYSIS: { label: string; description: string };
    OPINION: { label: string; description: string };
    SPONSORED: { label: string; description: string };
  };
  newsletter: {
    eyebrow: string;
    title: string;
    description: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    submit: string;
    submitting: string;
    genericError: string;
    networkError: string;
  };
  article: {
    sourcesTitle: string;
    aboutAuthor: string;
    allAuthorArticles: string;
    relatedTitle: string;
    share: string;
    copied: string;
    copyLink: string;
    minutes: string;
  };
  comments: {
    title: string;
    empty: string;
    leaveComment: string;
    moderationNote: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    bodyPlaceholder: string;
    submit: string;
    submitting: string;
    disabled: string;
    genericError: string;
    networkError: string;
  };
  search: {
    eyebrow: string;
    title: string;
    placeholder: string;
    submit: string;
    allCategories: string;
    allTypes: string;
    typeNews: string;
    typeAnalysis: string;
    typeOpinion: string;
    typeSponsored: string;
    tagPlaceholder: string;
    fromLabel: string;
    toLabel: string;
    resultsCount: string;
    loading: string;
    empty: string;
  };
  category: {
    archiveEyebrow: string;
    empty: string;
  };
  author: {
    chiefBadge: string;
    publishedArticles: string;
    empty: string;
    columnEyebrow: string;
    columnTitle: string;
    columnDisclaimerLead: string;
    columnDisclaimerBody: string;
    goToProfile: string;
    columnEmpty: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    emailTitle: string;
    phoneTitle: string;
    addressTitle: string;
    formTitle: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    subjectPlaceholder: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    genericError: string;
    networkError: string;
  };
  maintenance: {
    eyebrow: string;
    title: string;
    description: string;
    contactLabel: string;
  };
  notFound: {
    eyebrow: string;
    title: string;
    description: string;
    backHome: string;
    searchLink: string;
  };
  about: {
    eyebrow: string;
    title: string;
    introLead: string;
    introBody: string;
    missionTitle: string;
    missionBody: string;
    transparencyTitle: string;
    transparencyIntro: string;
    itemNewsTitle: string;
    itemNewsDesc: string;
    itemAnalysisTitle: string;
    itemAnalysisDesc: string;
    itemOpinionTitle: string;
    itemOpinionDesc: string;
    itemSponsoredTitle: string;
    itemSponsoredDesc: string;
    morePrefix: string;
    principlesLink: string;
    andWord: string;
    columnsLink: string;
    moreSuffix: string;
  };
}

export const DICTIONARIES: Record<Lang, Dictionary> = {
  uz: {
    header: {
      independentMedia: "MUSTAQIL XALQARO MEDIA",
      defaultTagline: "Mustaqil Xalqaro Jurnalistika, Geosiyosiy Tahlil va Intellektual Platforma",
      authorColumn: "Muallif qalamidan",
      lightMode: "Yorug‘",
      darkMode: "Tungi",
      toggleThemeAria: "Rang rejimini almashtirish",
      openMenuAria: "Menyuni ochish",
      search: "Qidiruv",
      searchPlaceholder: "Maqola, muallif, mavzu yoki kalit so‘z bo‘yicha qidiring...",
      searchSubmit: "Izlash",
      home: "Bosh sahifa",
      about: "Biz haqimizda",
      contact: "Aloqa",
      games: "O‘YINLAR",
      breaking: "Tezkor",
      languageLabel: "Til",
    },
    footer: {
      defaultDescription:
        "Jahon siyosati, diplomatiya, global bozorlar, texnologiya, kiberxavfsizlik va strategik tarixni yorituvchi mustaqil xalqaro raqamli media tashkiloti.",
      sectionsTitle: "Bo‘limlar",
      transparencyTitle: "Shaffoflik va Huquqiy Axborot",
      aboutLink: "Biz haqimizda",
      editorialPrinciples: "Tahririyat tamoyillari",
      correctionsPolicy: "Xatolarni tuzatish siyosati",
      privacyPolicy: "Maxfiylik siyosati",
      cookiePolicy: "Cookie siyosati",
      termsOfUse: "Foydalanish shartlari",
      disclaimer: "Javobgarlikdan voz kechish",
      materialTypesTitle: "Materiallar turlari ajratilgan",
      materialTypesNotice:
        "Materiallar turlari ajratilgan: Yangilik — tekshirilgan xabar. Tahlil — tahririyat tahlili. Shaxsiy fikr — muallifning qarashi, tasdiqlangan yangilik emas.",
      archiveSearch: "Arxiv qidiruvi",
      contactPage: "Aloqa",
      copyrightLine: "© 2026 Turan Medya. Barcha huquqlar va ma’lumotlar himoyalangan.",
    },
    home: {
      featuredBadge: "ASOSIY MAVZU",
      readMinutes: "daqiqa o‘qish",
      latestNews: "So‘nggi yangiliklar",
      all: "Barchasi",
      rating: "REYTING",
      mostRead: "Eng ko‘p o‘qilgan maqolalar",
      viewsSuffix: "o‘qish",
      authorBannerLabel: "TURAN MEDYA | MUALLIF QALAMIDAN",
      authorBannerTitle: "Shaxsiy fikrlar, strategik qarashlar va original tadqiqotlar",
      authorBannerDesc:
        "Ushbu bo‘limdagi materiallar muallifning shaxsiy intellektual qarashlari va tahliliy mulohazalarini aks ettiradi hamda xabar jurnalistikasidan alohida taqdim etiladi.",
      chiefAuthor: "Bosh muallif",
      authorProfileLink: "Profil va barcha esselar →",
      personalOpinionBadge: "SHAXSIY FIKR",
      minuteShort: "daqiqa",
      readAllColumns: "Barcha mualliflik maqolalarini o‘qish",
      editorsPick: "Muharrir tanlovi",
      editorsPickAccent: "SARALANGAN MATERIALLAR",
      worldPolitics: "Jahon siyosati",
      diplomacyTitle: "Xalqaro munosabatlar va diplomatiya",
      economyTitle: "Iqtisodiyot va global bozorlar",
      techTitle: "Texnologiya va sun’iy intellekt",
      cyberTitle: "Kiberxavfsizlik va raqamli diplomatiya",
      analysisTitle: "Tahlil va shaxsiy fikrlar",
      analysisAccent: "TARIX, STRATEGIYA VA EKSPERTIZA",
    },
    badges: {
      NEWS: {
        label: "YANGILIK",
        description: "Yangilik — tekshirilgan xabar",
      },
      ANALYSIS: {
        label: "TAHLIL",
        description: "Tahlil — tahririyat tahlili",
      },
      OPINION: {
        label: "SHAXSIY FIKR • MUALLIF QALAMIDAN",
        description: "Shaxsiy fikr — muallifning qarashi, tasdiqlangan yangilik emas",
      },
      SPONSORED: {
        label: "HOMIYLIK MATERIALI",
        description: "Hamkorlik asosida e’lon qilingan material",
      },
    },
    newsletter: {
      eyebrow: "Haftalik Tahliliy Dayjest",
      title: "TURAN MEDYA xabarnomasiga obuna bo‘ling",
      description:
        "Haftaning eng muhim geosiyosiy voqealari, chuqur tahlillar va mualliflik maqolalari to‘g‘ridan-to‘g‘ri elektron pochtangizga yuboriladi.",
      namePlaceholder: "Ismingiz (ixtiyoriy)",
      emailPlaceholder: "Email manzilingiz",
      submit: "Obuna bo‘lish",
      submitting: "Yuborilmoqda...",
      genericError: "Xatolik yuz berdi.",
      networkError: "Tarmoq xatoligi yuz berdi.",
    },
    article: {
      sourcesTitle: "Manbalar va havolalar",
      aboutAuthor: "Muallif haqida",
      allAuthorArticles: "Muallifning barcha maqolalari →",
      relatedTitle: "Mavzuga doir materiallar",
      share: "Ulashish:",
      copied: "Nusxalandi",
      copyLink: "Havola",
      minutes: "daqiqa",
    },
    comments: {
      title: "Fikr-mulohazalar",
      empty: "Hozircha tasdiqlangan izohlar yo‘q. Birinchi bo‘lib fikr bildiring.",
      leaveComment: "Izoh qoldirish",
      moderationNote: "Barcha izohlar tahririyat moderatsiyasidan so‘ng e’lon qilinadi. Email manzilingiz ommaviy ko‘rsatilmaydi.",
      namePlaceholder: "Ismingiz",
      emailPlaceholder: "Email manzilingiz",
      bodyPlaceholder: "Fikringizni yozing...",
      submit: "Izoh yuborish",
      submitting: "Yuborilmoqda...",
      disabled: "Ushbu saytda izohlar bo‘limi administrator tomonidan vaqtincha o‘chirilgan.",
      genericError: "Izoh yuborishda xatolik yuz berdi.",
      networkError: "Tarmoq xatoligi yuz berdi.",
    },
    search: {
      eyebrow: "ARXIV VA FILTRLASH",
      title: "Maqolalarni qidirish",
      placeholder: "Sarlavha, maqola matni, muallif, kategoriya yoki teg bo‘yicha...",
      submit: "Qidirish",
      allCategories: "Barcha kategoriyalar",
      allTypes: "Barcha material turlari",
      typeNews: "Yangilik",
      typeAnalysis: "Tahlil",
      typeOpinion: "Shaxsiy fikr (Muallif qalamidan)",
      typeSponsored: "Homiylik materiali",
      tagPlaceholder: "Teg slug (masalan: geosiyosat)",
      fromLabel: "Dan sana",
      toLabel: "Gacha sana",
      resultsCount: "Topilgan natijalar:",
      loading: "Yuklanmoqda...",
      empty: "So‘rovingiz bo‘yicha materiallar topilmadi. Filtrlarni o‘zgartirib ko‘ring.",
    },
    category: {
      archiveEyebrow: "BO‘LIM ARXIVI",
      empty: "Hozircha bu bo‘limda e’lon qilingan materiallar mavjud emas.",
    },
    author: {
      chiefBadge: "TURAN MEDYA • BOSH MUALLIF",
      publishedArticles: "E’lon qilingan maqolalar",
      empty: "Ushbu muallif tomonidan hali e’lon qilingan maqolalar mavjud emas.",
      columnEyebrow: "TURAN MEDYA | MUALLIF QALAMIDAN",
      columnTitle: "Shaxsiy fikrlar, strategik qarashlar va original intellektual tadqiqotlar",
      columnDisclaimerLead: "Shaffoflik eslatmasi:",
      columnDisclaimerBody:
        "Ushbu bo‘limda e’lon qilingan barcha materiallar mualliflarning shaxsiy tahliliy pozitsiyasi va ilmiy-publitsistik fikrlarini ifodalaydi. Shaxsiy fikrlar tasdiqlangan yangilik xabari emas.",
      goToProfile: "Muallif profiliga o‘tish",
      columnEmpty: "Hozircha mualliflik maqolalari mavjud emas.",
    },
    contact: {
      eyebrow: "TAHRIRIYAT BILAN BOG‘LANISH",
      title: "Aloqa",
      emailTitle: "Elektron pochta",
      phoneTitle: "Telefon",
      addressTitle: "Manzil",
      formTitle: "Tahririyatga xabar yuborish",
      namePlaceholder: "Ismingiz / Tashkilotingiz",
      emailPlaceholder: "Email manzilingiz",
      subjectPlaceholder: "Murojaat mavzusi",
      messagePlaceholder: "Xabar matni...",
      submit: "Murojaatni yuborish",
      submitting: "Yuborilmoqda...",
      genericError: "Xabar yuborilmadi.",
      networkError: "Tarmoq xatoligi.",
    },
    maintenance: {
      eyebrow: "Texnik profilaktika",
      title: "Platforma yangilanmoqda",
      description:
        "TURAN MEDYA texnik va tahririy tizimlari yangilanmoqda. Tez orada to‘liq faoliyatni davom ettiramiz.",
      contactLabel: "Aloqa:",
    },
    notFound: {
      eyebrow: "404 • SAHIFA TOPILMADI",
      title: "So‘ralgan sahifa topilmadi",
      description: "Ushbu sahifa ko‘chirilgan, o‘chirilgan yoki havola noto‘g‘ri kiritilgan bo‘lishi mumkin.",
      backHome: "Bosh sahifaga qaytish",
      searchLink: "Maqolalarni qidirish",
    },
    about: {
      eyebrow: "MEDIANING MISSIYASI VA KONSEPSIYASI",
      title: "TURAN MEDYA haqida",
      introLead: "TURAN MEDYA",
      introBody:
        "— jahon siyosati, xalqaro munosabatlar, diplomatiya, global iqtisodiyot, texnologiya, sun’iy intellekt, kiberxavfsizlik va strategik tarixni chuqur yorituvchi mustaqil xalqaro raqamli media tashkilotidir.",
      missionTitle: "Bizning vazifamiz",
      missionBody:
        "Tezkor axborot oqimi sharoitida shov-shuvdan xoli, dalillarga asoslangan va strategik chuqurlikka ega jurnalistikani taqdim etish, shuningdek mintaqaviy va global jarayonlarni mustaqil intellektual nuqtai nazardan tahlil qilish.",
      transparencyTitle: "Shaffoflik va janrlar chegarasi",
      transparencyIntro:
        "TURAN MEDYA o‘quvchilar oldidagi mas’uliyatini anglagan holda barcha materiallarni to‘rt toifaga aniq ajratadi:",
      itemNewsTitle: "Yangilik:",
      itemNewsDesc: "tekshirilgan xabar, tasdiqlangan faktlar va manbalarga tayangan jurnalistik material.",
      itemAnalysisTitle: "Tahlil:",
      itemAnalysisDesc: "tahririyat tahlili — geosiyosiy, iqtisodiy va texnologik jarayonlarning chuqur sharhi.",
      itemOpinionTitle: "Shaxsiy fikr (MUALLIF QALAMIDAN):",
      itemOpinionDesc: "muallifning qarashi, tasdiqlangan yangilik emas.",
      itemSponsoredTitle: "Homiylik materiallari:",
      itemSponsoredDesc: "tijoriy yoki hamkorlik asosidagi materiallar ochiq belgilab ko‘rsatiladi.",
      morePrefix: "Batafsil tanishish uchun ",
      principlesLink: "Tahririyat tamoyillari",
      andWord: " va ",
      columnsLink: "Muallif qalamidan",
      moreSuffix: " bo‘limlariga tashrif buyuring.",
    },
  },
  tr: {
    header: {
      independentMedia: "BAĞIMSIZ ULUSLARARASI MEDYA",
      defaultTagline: "Bağımsız Uluslararası Gazetecilik, Jeopolitik Analiz ve Entelektüel Platform",
      authorColumn: "Yazarın Kaleminden",
      lightMode: "Açık",
      darkMode: "Karanlık",
      toggleThemeAria: "Tema modunu değiştir",
      openMenuAria: "Menüyü aç",
      search: "Ara",
      searchPlaceholder: "Makale, yazar, konu veya anahtar kelime ile ara...",
      searchSubmit: "Ara",
      home: "Ana Sayfa",
      about: "Hakkımızda",
      contact: "İletişim",
      games: "OYUNLAR",
      breaking: "Son Dakika",
      languageLabel: "Dil",
    },
    footer: {
      defaultDescription:
        "Dünya siyaseti, diplomasi, küresel piyasalar, teknoloji, siber güvenlik ve stratejik tarihi ele alan bağımsız uluslararası dijital medya kuruluşu.",
      sectionsTitle: "Kategoriler",
      transparencyTitle: "Şeffaflık ve Hukuki Bilgiler",
      aboutLink: "Hakkımızda",
      editorialPrinciples: "Yayın İlkeleri",
      correctionsPolicy: "Düzeltme Politikası",
      privacyPolicy: "Gizlilik Politikası",
      cookiePolicy: "Çerez Politikası",
      termsOfUse: "Kullanım Koşulları",
      disclaimer: "Sorumluluk Reddi",
      materialTypesTitle: "Materyal Türleri Ayrımı",
      materialTypesNotice:
        "Materyal türleri ayrılmıştır: Haber — doğrulanmış haberdir. Analiz — editöryal analizdir. Kişisel görüş — yazarın bakış açısıdır, doğrulanmış haber değildir.",
      archiveSearch: "Arşiv Araması",
      contactPage: "İletişim",
      copyrightLine: "© 2026 Turan Medya. Tüm hakları ve bilgileri saklıdır.",
    },
    home: {
      featuredBadge: "MANŞET",
      readMinutes: "dk okuma",
      latestNews: "Son Haberler",
      all: "Tümü",
      rating: "SIRALAMA",
      mostRead: "En Çok Okunan Makaleler",
      viewsSuffix: "okuma",
      authorBannerLabel: "TURAN MEDYA | YAZARIN KALEMİNDEN",
      authorBannerTitle: "Kişisel görüşler, stratejik perspektifler ve özgün araştırmalar",
      authorBannerDesc:
        "Bu bölümdeki içerikler yazarın kişisel entelektüel görüşlerini ve analitik değerlendirmelerini yansıtır ve haber gazeteciliğinden ayrı sunulur.",
      chiefAuthor: "Başyazar",
      authorProfileLink: "Profil ve tüm yazılar →",
      personalOpinionBadge: "KİŞİSEL GÖRÜŞ",
      minuteShort: "dk",
      readAllColumns: "Tüm köşe yazılarını oku",
      editorsPick: "Editörün Seçimi",
      editorsPickAccent: "SEÇKİN İÇERİKLER",
      worldPolitics: "Dünya Siyaseti",
      diplomacyTitle: "Uluslararası İlişkiler ve Diplomasi",
      economyTitle: "Ekonomi ve Küresel Piyasalar",
      techTitle: "Teknoloji ve Yapay Zekâ",
      cyberTitle: "Siber Güvenlik ve Dijital Diplomasi",
      analysisTitle: "Analiz ve Kişisel Görüşler",
      analysisAccent: "TARİH, STRATEJİ VE UZMANLIK",
    },
    badges: {
      NEWS: {
        label: "HABER",
        description: "Haber — doğrulanmış haberdir",
      },
      ANALYSIS: {
        label: "ANALİZ",
        description: "Analiz — editöryal analizdir",
      },
      OPINION: {
        label: "KİŞİSEL GÖRÜŞ • YAZARIN KALEMİNDEN",
        description: "Kişisel görüş — yazarın bakış açısıdır, doğrulanmış haber değildir",
      },
      SPONSORED: {
        label: "SPONSORLU İÇERİK",
        description: "İş birliği kapsamında yayımlanan içerik",
      },
    },
    newsletter: {
      eyebrow: "Haftalık Analiz Bülteni",
      title: "TURAN MEDYA bültenine abone olun",
      description:
        "Haftanın en önemli jeopolitik gelişmeleri, derin analizler ve köşe yazıları doğrudan e-posta adresinize gelsin.",
      namePlaceholder: "Adınız (isteğe bağlı)",
      emailPlaceholder: "E-posta adresiniz",
      submit: "Abone Ol",
      submitting: "Gönderiliyor...",
      genericError: "Bir hata oluştu.",
      networkError: "Ağ hatası oluştu.",
    },
    article: {
      sourcesTitle: "Kaynaklar ve Bağlantılar",
      aboutAuthor: "Yazar Hakkında",
      allAuthorArticles: "Yazarın tüm makaleleri →",
      relatedTitle: "İlgili Materyaller",
      share: "Paylaş:",
      copied: "Kopyalandı",
      copyLink: "Bağlantı",
      minutes: "dakika",
    },
    comments: {
      title: "Yorumlar",
      empty: "Henüz onaylanmış yorum yok. İlk yorumu siz yazın.",
      leaveComment: "Yorum Yap",
      moderationNote: "Tüm yorumlar editör onayından sonra yayımlanır. E-posta adresiniz herkese açık gösterilmez.",
      namePlaceholder: "Adınız",
      emailPlaceholder: "E-posta adresiniz",
      bodyPlaceholder: "Görüşünüzü yazın...",
      submit: "Yorumu Gönder",
      submitting: "Gönderiliyor...",
      disabled: "Yorumlar yönetici tarafından geçici olarak kapatılmıştır.",
      genericError: "Yorum gönderilirken bir hata oluştu.",
      networkError: "Ağ hatası oluştu.",
    },
    search: {
      eyebrow: "ARŞİV VE FİLTRELEME",
      title: "Makalelerde Ara",
      placeholder: "Başlık, içerik, yazar, kategori veya etiket ile arayın...",
      submit: "Ara",
      allCategories: "Tüm kategoriler",
      allTypes: "Tüm içerik türleri",
      typeNews: "Haber",
      typeAnalysis: "Analiz",
      typeOpinion: "Kişisel Görüş (Yazarın Kaleminden)",
      typeSponsored: "Sponsorlu İçerik",
      tagPlaceholder: "Etiket (örn: geosiyosat)",
      fromLabel: "Başlangıç tarihi",
      toLabel: "Bitiş tarihi",
      resultsCount: "Bulunan sonuçlar:",
      loading: "Yükleniyor...",
      empty: "Aramanızla eşleşen içerik bulunamadı. Filtreleri değiştirip tekrar deneyin.",
    },
    category: {
      archiveEyebrow: "KATEGORİ ARŞİVİ",
      empty: "Bu kategoride henüz yayımlanmış içerik bulunmamaktadır.",
    },
    author: {
      chiefBadge: "TURAN MEDYA • BAŞYAZAR",
      publishedArticles: "Yayımlanan Makaleler",
      empty: "Bu yazarın henüz yayımlanmış makalesi bulunmamaktadır.",
      columnEyebrow: "TURAN MEDYA | YAZARIN KALEMİNDEN",
      columnTitle: "Kişisel görüşler, stratejik perspektifler ve özgün entelektüel araştırmalar",
      columnDisclaimerLead: "Şeffaflık notu:",
      columnDisclaimerBody:
        "Bu bölümde yayımlanan tüm içerikler yazarların kişisel analitik pozisyonunu ve görüşlerini yansıtır. Kişisel görüşler doğrulanmış haber değildir.",
      goToProfile: "Yazar profiline git",
      columnEmpty: "Henüz köşe yazısı bulunmamaktadır.",
    },
    contact: {
      eyebrow: "EDİTÖRYAL İLETİŞİM",
      title: "İletişim",
      emailTitle: "E-posta",
      phoneTitle: "Telefon",
      addressTitle: "Adres",
      formTitle: "Editörlüğe Mesaj Gönder",
      namePlaceholder: "Adınız / Kurumunuz",
      emailPlaceholder: "E-posta adresiniz",
      subjectPlaceholder: "Mesaj konusu",
      messagePlaceholder: "Mesajınız...",
      submit: "Mesajı Gönder",
      submitting: "Gönderiliyor...",
      genericError: "Mesaj gönderilemedi.",
      networkError: "Ağ hatası.",
    },
    maintenance: {
      eyebrow: "Teknik Bakım",
      title: "Platform güncelleniyor",
      description:
        "TURAN MEDYA teknik ve editöryal sistemleri güncellenmektedir. Kısa süre içinde tam hizmete devam edeceğiz.",
      contactLabel: "İletişim:",
    },
    notFound: {
      eyebrow: "404 • SAYFA BULUNAMADI",
      title: "Aradığınız sayfa bulunamadı",
      description: "Bu sayfa taşınmış, silinmiş veya bağlantı hatalı girilmiş olabilir.",
      backHome: "Ana sayfaya dön",
      searchLink: "Makalelerde ara",
    },
    about: {
      eyebrow: "MEDYA MİSYONU VE KONSEPTİ",
      title: "TURAN MEDYA Hakkında",
      introLead: "TURAN MEDYA",
      introBody:
        "— dünya siyaseti, uluslararası ilişkiler, diplomasi, küresel ekonomi, teknoloji, yapay zekâ, siber güvenlik ve stratejik tarihi derinlemesine ele alan bağımsız uluslararası dijital medya kuruluşudur.",
      missionTitle: "Misyonumuz",
      missionBody:
        "Hızlı bilgi akışı içinde sansasyondan uzak, kanıta dayalı ve stratejik derinliğe sahip gazetecilik sunmak; bölgesel ve küresel süreçleri bağımsız entelektüel bakış açısıyla analiz etmek.",
      transparencyTitle: "Şeffaflık ve Tür Ayrımı",
      transparencyIntro:
        "TURAN MEDYA, okurlarına karşı sorumluluğunun bilinciyle tüm materyalleri dört kategoriye açıkça ayırır:",
      itemNewsTitle: "Haber:",
      itemNewsDesc: "doğrulanmış haber, teyit edilmiş olgu ve kaynaklara dayanan gazetecilik içeriği.",
      itemAnalysisTitle: "Analiz:",
      itemAnalysisDesc: "editöryal analiz — jeopolitik, ekonomik ve teknolojik süreçlerin derinlemesine incelemesi.",
      itemOpinionTitle: "Kişisel Görüş (YAZARIN KALEMİNDEN):",
      itemOpinionDesc: "yazarın kendi görüşüdür, doğrulanmış haber değildir.",
      itemSponsoredTitle: "Sponsorlu İçerikler:",
      itemSponsoredDesc: "ticari veya iş birliği kapsamındaki içerikler açıkça işaretlenir.",
      morePrefix: "Ayrıntılı bilgi için ",
      principlesLink: "Yayın İlkeleri",
      andWord: " ve ",
      columnsLink: "Yazarın Kaleminden",
      moreSuffix: " bölümlerini ziyaret edebilirsiniz.",
    },
  },
  ru: {
    header: {
      independentMedia: "НЕЗАВИСИМОЕ МЕЖДУНАРОДНОЕ МЕДИА",
      defaultTagline: "Независимая международная журналистика, геополитический анализ и интеллектуальная платформа",
      authorColumn: "Колонка автора",
      lightMode: "Светлая",
      darkMode: "Тёмная",
      toggleThemeAria: "Переключить тему оформления",
      openMenuAria: "Открыть меню",
      search: "Поиск",
      searchPlaceholder: "Поиск по статьям, авторам, темам и ключевым словам...",
      searchSubmit: "Найти",
      home: "Главная",
      about: "О нас",
      contact: "Контакты",
      games: "ИГРЫ",
      breaking: "Срочно",
      languageLabel: "Язык",
    },
    footer: {
      defaultDescription:
        "Независимое международное цифровое издание, освещающее мировую политику, дипломатию, глобальные рынки, технологии, кибербезопасность и стратегическую историю.",
      sectionsTitle: "Разделы",
      transparencyTitle: "Прозрачность и правовая информация",
      aboutLink: "О нас",
      editorialPrinciples: "Редакционные принципы",
      correctionsPolicy: "Политика исправлений",
      privacyPolicy: "Политика конфиденциальности",
      cookiePolicy: "Политика Cookie",
      termsOfUse: "Условия использования",
      disclaimer: "Отказ от ответственности",
      materialTypesTitle: "Разграничение типов материалов",
      materialTypesNotice:
        "Типы материалов разграничены: Новость — проверенное сообщение. Аналитика — редакционный анализ. Личное мнение — взгляд автора, не подтверждённая новость.",
      archiveSearch: "Поиск по архиву",
      contactPage: "Контакты",
      copyrightLine: "© 2026 Turan Medya. Все права и информация защищены.",
    },
    home: {
      featuredBadge: "ГЛАВНАЯ ТЕМА",
      readMinutes: "мин чтения",
      latestNews: "Последние новости",
      all: "Все",
      rating: "РЕЙТИНГ",
      mostRead: "Самые читаемые статьи",
      viewsSuffix: "просм.",
      authorBannerLabel: "TURAN MEDYA | КОЛОНКА АВТОРА",
      authorBannerTitle: "Личные мнения, стратегические взгляды и оригинальные исследования",
      authorBannerDesc:
        "Материалы этого раздела отражают личную интеллектуальную позицию автора и аналитические размышления и представлены отдельно от новостной журналистики.",
      chiefAuthor: "Главный автор",
      authorProfileLink: "Профиль и все эссе →",
      personalOpinionBadge: "ЛИЧНОЕ МНЕНИЕ",
      minuteShort: "мин",
      readAllColumns: "Читать все авторские статьи",
      editorsPick: "Выбор редакции",
      editorsPickAccent: "ИЗБРАННЫЕ МАТЕРИАЛЫ",
      worldPolitics: "Мировая политика",
      diplomacyTitle: "Международные отношения и дипломатия",
      economyTitle: "Экономика и глобальные рынки",
      techTitle: "Технологии и искусственный интеллект",
      cyberTitle: "Кибербезопасность и цифровая дипломатия",
      analysisTitle: "Аналитика и личные мнения",
      analysisAccent: "ИСТОРИЯ, СТРАТЕГИЯ И ЭКСПЕРТИЗА",
    },
    badges: {
      NEWS: {
        label: "НОВОСТЬ",
        description: "Новость — проверенное сообщение",
      },
      ANALYSIS: {
        label: "АНАЛИТИКА",
        description: "Аналитика — редакционный анализ",
      },
      OPINION: {
        label: "ЛИЧНОЕ МНЕНИЕ • КОЛОНКА АВТОРА",
        description: "Личное мнение — взгляд автора, не подтверждённая новость",
      },
      SPONSORED: {
        label: "ПАРТНЁРСКИЙ МАТЕРИАЛ",
        description: "Материал, опубликованный на основе партнёрства",
      },
    },
    newsletter: {
      eyebrow: "Еженедельный аналитический дайджест",
      title: "Подпишитесь на рассылку TURAN MEDYA",
      description:
        "Главные геополитические события недели, глубокая аналитика и авторские статьи прямо на вашу электронную почту.",
      namePlaceholder: "Ваше имя (необязательно)",
      emailPlaceholder: "Ваш email",
      submit: "Подписаться",
      submitting: "Отправка...",
      genericError: "Произошла ошибка.",
      networkError: "Ошибка сети.",
    },
    article: {
      sourcesTitle: "Источники и ссылки",
      aboutAuthor: "Об авторе",
      allAuthorArticles: "Все статьи автора →",
      relatedTitle: "Материалы по теме",
      share: "Поделиться:",
      copied: "Скопировано",
      copyLink: "Ссылка",
      minutes: "мин",
    },
    comments: {
      title: "Комментарии",
      empty: "Пока нет одобренных комментариев. Оставьте первый отзыв.",
      leaveComment: "Оставить комментарий",
      moderationNote: "Все комментарии публикуются после модерации редакцией. Ваш email не отображается публично.",
      namePlaceholder: "Ваше имя",
      emailPlaceholder: "Ваш email",
      bodyPlaceholder: "Напишите ваш комментарий...",
      submit: "Отправить комментарий",
      submitting: "Отправка...",
      disabled: "Комментарии временно отключены администратором.",
      genericError: "Ошибка при отправке комментария.",
      networkError: "Ошибка сети.",
    },
    search: {
      eyebrow: "АРХИВ И ФИЛЬТРАЦИЯ",
      title: "Поиск материалов",
      placeholder: "По заголовку, тексту, автору, категории или тегу...",
      submit: "Искать",
      allCategories: "Все категории",
      allTypes: "Все типы материалов",
      typeNews: "Новость",
      typeAnalysis: "Аналитика",
      typeOpinion: "Личное мнение (Колонка автора)",
      typeSponsored: "Партнёрский материал",
      tagPlaceholder: "Тег (например: geosiyosat)",
      fromLabel: "Дата от",
      toLabel: "Дата до",
      resultsCount: "Найдено результатов:",
      loading: "Загрузка...",
      empty: "По вашему запросу материалы не найдены. Попробуйте изменить фильтры.",
    },
    category: {
      archiveEyebrow: "АРХИВ РАЗДЕЛА",
      empty: "В этом разделе пока нет опубликованных материалов.",
    },
    author: {
      chiefBadge: "TURAN MEDYA • ГЛАВНЫЙ АВТОР",
      publishedArticles: "Опубликованные статьи",
      empty: "У этого автора пока нет опубликованных материалов.",
      columnEyebrow: "TURAN MEDYA | КОЛОНКА АВТОРА",
      columnTitle: "Личные мнения, стратегические взгляды и оригинальные исследования",
      columnDisclaimerLead: "Примечание о прозрачности:",
      columnDisclaimerBody:
        "Все материалы в данном разделе отражают личную аналитическую позицию авторов и не являются подтверждёнными новостными сообщениями.",
      goToProfile: "Перейти в профиль автора",
      columnEmpty: "Пока нет авторских колонок.",
    },
    contact: {
      eyebrow: "СВЯЗЬ С РЕДАКЦИЕЙ",
      title: "Контакты",
      emailTitle: "Электронная почта",
      phoneTitle: "Телефон",
      addressTitle: "Адрес",
      formTitle: "Отправить сообщение в редакцию",
      namePlaceholder: "Ваше имя / Организация",
      emailPlaceholder: "Ваш email",
      subjectPlaceholder: "Тема обращения",
      messagePlaceholder: "Текст сообщения...",
      submit: "Отправить сообщение",
      submitting: "Отправка...",
      genericError: "Не удалось отправить сообщение.",
      networkError: "Ошибка сети.",
    },
    maintenance: {
      eyebrow: "Техническое обслуживание",
      title: "Платформа обновляется",
      description:
        "Технические и редакционные системы TURAN MEDYA обновляются. Мы скоро вернёмся к полноценной работе.",
      contactLabel: "Контакты:",
    },
    notFound: {
      eyebrow: "404 • СТРАНИЦА НЕ НАЙДЕНА",
      title: "Запрашиваемая страница не найдена",
      description: "Возможно, страница была перемещена, удалена или ссылка введена неверно.",
      backHome: "На главную",
      searchLink: "Поиск статей",
    },
    about: {
      eyebrow: "МИССИЯ И КОНЦЕПЦИЯ МЕДИА",
      title: "О TURAN MEDYA",
      introLead: "TURAN MEDYA",
      introBody:
        "— независимая международная цифровая медиа-организация, глубоко освещающая мировую политику, международные отношения, дипломатию, глобальную экономику, технологии, искусственный интеллект, кибербезопасность и стратегическую историю.",
      missionTitle: "Наша миссия",
      missionBody:
        "Представлять в условиях стремительного информационного потока свободную от сенсаций, основанную на фактах и стратегически глубокую журналистику, а также анализировать региональные и глобальные процессы с независимой интеллектуальной точки зрения.",
      transparencyTitle: "Прозрачность и разграничение жанров",
      transparencyIntro:
        "Осознавая ответственность перед читателями, TURAN MEDYA чётко разделяет все материалы на четыре категории:",
      itemNewsTitle: "Новость:",
      itemNewsDesc: "проверенное сообщение, основанное на подтверждённых фактах и источниках.",
      itemAnalysisTitle: "Аналитика:",
      itemAnalysisDesc: "редакционный анализ геополитических, экономических и технологических процессов.",
      itemOpinionTitle: "Личное мнение (КОЛОНКА АВТОРА):",
      itemOpinionDesc: "взгляд автора, не подтверждённая новость.",
      itemSponsoredTitle: "Партнёрские материалы:",
      itemSponsoredDesc: "коммерческие или партнёрские публикации всегда явно маркируются.",
      morePrefix: "Подробнее см. разделы ",
      principlesLink: "Редакционные принципы",
      andWord: " и ",
      columnsLink: "Колонка автора",
      moreSuffix: ".",
    },
  },
  en: {
    header: {
      independentMedia: "INDEPENDENT INTERNATIONAL MEDIA",
      defaultTagline: "Independent International Journalism, Geopolitical Analysis & Intellectual Platform",
      authorColumn: "Author's Column",
      lightMode: "Light",
      darkMode: "Dark",
      toggleThemeAria: "Switch color theme",
      openMenuAria: "Open menu",
      search: "Search",
      searchPlaceholder: "Search articles, authors, topics, or keywords...",
      searchSubmit: "Search",
      home: "Home",
      about: "About Us",
      contact: "Contact",
      games: "GAMES",
      breaking: "Breaking",
      languageLabel: "Language",
    },
    footer: {
      defaultDescription:
        "An independent international digital media organization covering world politics, diplomacy, global markets, technology, cybersecurity, and strategic history.",
      sectionsTitle: "Categories",
      transparencyTitle: "Transparency & Legal",
      aboutLink: "About Us",
      editorialPrinciples: "Editorial Principles",
      correctionsPolicy: "Corrections Policy",
      privacyPolicy: "Privacy Policy",
      cookiePolicy: "Cookie Policy",
      termsOfUse: "Terms of Use",
      disclaimer: "Disclaimer",
      materialTypesTitle: "Content Types Separated",
      materialTypesNotice:
        "Content types are separated: News — verified reporting. Analysis — editorial analysis. Opinion — the author's perspective, not verified news.",
      archiveSearch: "Archive Search",
      contactPage: "Contact",
      copyrightLine: "© 2026 Turan Medya. All rights and information reserved.",
    },
    home: {
      featuredBadge: "TOP STORY",
      readMinutes: "min read",
      latestNews: "Latest News",
      all: "View All",
      rating: "RANKING",
      mostRead: "Most Read Articles",
      viewsSuffix: "views",
      authorBannerLabel: "TURAN MEDYA | AUTHOR'S COLUMN",
      authorBannerTitle: "Personal views, strategic perspectives, and original research",
      authorBannerDesc:
        "Materials in this section reflect the author's personal intellectual perspective and analytical commentary, presented separately from news reporting.",
      chiefAuthor: "Chief Author",
      authorProfileLink: "Profile & all essays →",
      personalOpinionBadge: "OPINION",
      minuteShort: "min",
      readAllColumns: "Read all opinion columns",
      editorsPick: "Editor's Pick",
      editorsPickAccent: "CURATED REPORTS",
      worldPolitics: "World Politics",
      diplomacyTitle: "International Relations & Diplomacy",
      economyTitle: "Economy & Global Markets",
      techTitle: "Technology & Artificial Intelligence",
      cyberTitle: "Cybersecurity & Digital Diplomacy",
      analysisTitle: "Analysis & Personal Opinions",
      analysisAccent: "HISTORY, STRATEGY & EXPERTISE",
    },
    badges: {
      NEWS: {
        label: "NEWS",
        description: "News — verified reporting",
      },
      ANALYSIS: {
        label: "ANALYSIS",
        description: "Analysis — editorial analysis",
      },
      OPINION: {
        label: "OPINION • AUTHOR'S COLUMN",
        description: "Opinion — the author's perspective, not verified news",
      },
      SPONSORED: {
        label: "SPONSORED",
        description: "Commercial or partner-sponsored content",
      },
    },
    newsletter: {
      eyebrow: "Weekly Analytical Digest",
      title: "Subscribe to the TURAN MEDYA newsletter",
      description:
        "Receive the week's key geopolitical developments, in-depth analyses, and author columns directly in your inbox.",
      namePlaceholder: "Your name (optional)",
      emailPlaceholder: "Your email address",
      submit: "Subscribe",
      submitting: "Sending...",
      genericError: "An error occurred.",
      networkError: "A network error occurred.",
    },
    article: {
      sourcesTitle: "Sources & References",
      aboutAuthor: "About the Author",
      allAuthorArticles: "All articles by this author →",
      relatedTitle: "Related Materials",
      share: "Share:",
      copied: "Copied",
      copyLink: "Copy link",
      minutes: "min",
    },
    comments: {
      title: "Comments",
      empty: "No approved comments yet. Be the first to share your thoughts.",
      leaveComment: "Leave a Comment",
      moderationNote: "All comments are published after editorial moderation. Your email address is not shown publicly.",
      namePlaceholder: "Your name",
      emailPlaceholder: "Your email address",
      bodyPlaceholder: "Write your comment...",
      submit: "Submit Comment",
      submitting: "Submitting...",
      disabled: "Comments are temporarily disabled by the administrator.",
      genericError: "Failed to submit comment.",
      networkError: "A network error occurred.",
    },
    search: {
      eyebrow: "ARCHIVE & FILTERING",
      title: "Search Articles",
      placeholder: "Search by headline, text, author, category, or tag...",
      submit: "Search",
      allCategories: "All categories",
      allTypes: "All content types",
      typeNews: "News",
      typeAnalysis: "Analysis",
      typeOpinion: "Opinion (Author's Column)",
      typeSponsored: "Sponsored",
      tagPlaceholder: "Tag slug (e.g. geosiyosat)",
      fromLabel: "From date",
      toLabel: "To date",
      resultsCount: "Results found:",
      loading: "Loading...",
      empty: "No articles matched your query. Try adjusting the filters.",
    },
    category: {
      archiveEyebrow: "CATEGORY ARCHIVE",
      empty: "There are no published articles in this category yet.",
    },
    author: {
      chiefBadge: "TURAN MEDYA • CHIEF AUTHOR",
      publishedArticles: "Published Articles",
      empty: "This author has no published articles yet.",
      columnEyebrow: "TURAN MEDYA | AUTHOR'S COLUMN",
      columnTitle: "Personal views, strategic perspectives, and original intellectual research",
      columnDisclaimerLead: "Transparency note:",
      columnDisclaimerBody:
        "All materials published in this section represent the authors' personal analytical positions and commentary, and are not verified news reports.",
      goToProfile: "View author profile",
      columnEmpty: "No author columns have been published yet.",
    },
    contact: {
      eyebrow: "EDITORIAL CONTACT",
      title: "Contact",
      emailTitle: "Email",
      phoneTitle: "Phone",
      addressTitle: "Address",
      formTitle: "Send a Message to the Editorial Team",
      namePlaceholder: "Your Name / Organization",
      emailPlaceholder: "Your email address",
      subjectPlaceholder: "Subject",
      messagePlaceholder: "Your message...",
      submit: "Send Message",
      submitting: "Sending...",
      genericError: "Failed to send message.",
      networkError: "Network error.",
    },
    maintenance: {
      eyebrow: "Scheduled Maintenance",
      title: "Platform is updating",
      description:
        "TURAN MEDYA technical and editorial systems are currently being updated. We will resume full service shortly.",
      contactLabel: "Contact:",
    },
    notFound: {
      eyebrow: "404 • PAGE NOT FOUND",
      title: "The requested page could not be found",
      description: "The page may have been moved, removed, or the link may be incorrect.",
      backHome: "Back to Home",
      searchLink: "Search Articles",
    },
    about: {
      eyebrow: "MISSION & CONCEPT",
      title: "About TURAN MEDYA",
      introLead: "TURAN MEDYA",
      introBody:
        "is an independent international digital media organization providing in-depth coverage of world politics, international relations, diplomacy, global economics, technology, artificial intelligence, cybersecurity, and strategic history.",
      missionTitle: "Our Mission",
      missionBody:
        "To deliver fact-based, non-sensational journalism with strategic depth amidst rapid information flows, and to analyze regional and global developments from an independent intellectual standpoint.",
      transparencyTitle: "Transparency & Separation of Genres",
      transparencyIntro:
        "Recognizing our responsibility to readers, TURAN MEDYA clearly separates all materials into four categories:",
      itemNewsTitle: "News:",
      itemNewsDesc: "verified reporting based on confirmed facts and sources.",
      itemAnalysisTitle: "Analysis:",
      itemAnalysisDesc: "editorial analysis of geopolitical, economic, and technological developments.",
      itemOpinionTitle: "Opinion (AUTHOR'S COLUMN):",
      itemOpinionDesc: "the author's personal perspective, not verified news.",
      itemSponsoredTitle: "Sponsored Content:",
      itemSponsoredDesc: "commercial or partnership materials are always explicitly labeled.",
      morePrefix: "To learn more, visit our ",
      principlesLink: "Editorial Principles",
      andWord: " and ",
      columnsLink: "Author's Column",
      moreSuffix: " sections.",
    },
  },
};

export function getDict(lang: Lang): Dictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES.uz;
}
