import type { Lang } from "./i18n";

export interface AdminDictionary {
  shell: {
    loading: string;
    portalBadge: string;
    openMenuAria: string;
    switchThemeAria: string;
    viewSite: string;
    logout: string;
    light: string;
    dark: string;
    nav: {
      dashboard: string;
      articles: string;
      media: string;
      categories: string;
      authors: string;
      comments: string;
      newsletter: string;
      settings: string;
      users: string;
      security: string;
      audit: string;
      analytics: string;
    };
  };
  login: {
    eyebrow: string;
    title: string;
    subtitle: string;
    securityNote: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    submit: string;
    submitting: string;
    forgotPassword: string;
    backToSite: string;
    backToLogin: string;
    resetTitle: string;
    resetDesc: string;
    resetEmailPlaceholder: string;
    resetSubmit: string;
    resetSending: string;
    mfaTitle: string;
    mfaDesc: string;
    mfaSubmit: string;
    mfaVerifying: string;
    errGeneric: string;
    errServer: string;
    errMfa: string;
    errNetwork: string;
  };
  resetPassword: {
    title: string;
    success: string;
    goToLogin: string;
    placeholder: string;
    submit: string;
    loading: string;
    errGeneric: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    newArticle: string;
    loading: string;
    close: string;
    kpiTotal: string;
    kpiPublished: string;
    kpiDraft: string;
    kpiScheduled: string;
    kpiViews: string;
    kpiSubscribers: string;
    byCategory: string;
    checkScheduled: string;
    unitCount: string;
    byType: string;
    typeNews: string;
    typeAnalysis: string;
    typeOpinion: string;
    typeSponsored: string;
    unreadContacts: string;
    topArticles: string;
    recentComments: string;
    all: string;
    recentAudits: string;
    journal: string;
    systemUser: string;
  };
  articles: {
    title: string;
    subtitle: string;
    newArticle: string;
    newTitle: string;
    newSubtitle: string;
    editTitle: string;
    editSubtitle: string;
    searchPlaceholder: string;
    allStatuses: string;
    statusPublished: string;
    statusDraft: string;
    statusScheduled: string;
    statusUnpublished: string;
    statusArchived: string;
    allTypes: string;
    typeNews: string;
    typeAnalysis: string;
    typeOpinion: string;
    typeSponsored: string;
    filterBtn: string;
    colTitle: string;
    colType: string;
    colCategory: string;
    colAuthor: string;
    colStatus: string;
    colViews: string;
    colActions: string;
    loading: string;
    empty: string;
    edit: string;
  };
  editor: {
    loading: string;
    statusLabel: string;
    autosavedAt: string;
    preview: string;
    saveDraft: string;
    publishNow: string;
    unpublish: string;
    archive: string;
    deleteBtn: string;
    titleLabel: string;
    titlePlaceholder: string;
    excerptLabel: string;
    excerptPlaceholder: string;
    bodyLabel: string;
    sourcesTitle: string;
    addSource: string;
    sourceNamePlaceholder: string;
    revisionsTitle: string;
    versionPrefix: string;
    restoreBtn: string;
    classificationTitle: string;
    materialTypeLabel: string;
    categoryLabel: string;
    authorLabel: string;
    tagsLabel: string;
    flagFeatured: string;
    flagBreaking: string;
    flagEditorsPick: string;
    flagAuthorColumn: string;
    scheduledLabel: string;
    scheduleBtn: string;
    coverTitle: string;
    uploadNewImage: string;
    coverUrlPlaceholder: string;
    coverAltPlaceholder: string;
    coverCaptionPlaceholder: string;
    seoTitle: string;
    slugPlaceholder: string;
    seoTitlePlaceholder: string;
    seoDescPlaceholder: string;
    ogImagePlaceholder: string;
    canonicalPlaceholder: string;
    changeSummaryPlaceholder: string;
    previewModalTitle: string;
    close: string;
    deleteModalTitle: string;
    deleteModalBody: string;
    cancel: string;
    confirmDelete: string;
    savedMsg: string;
    restoredMsg: string;
  };
  media: {
    title: string;
    subtitle: string;
    folderLabel: string;
    altLabel: string;
    altPlaceholder: string;
    uploadBtn: string;
    searchPlaceholder: string;
    allFolders: string;
    searchBtn: string;
    folderPrefix: string;
    edit: string;
    editModalTitle: string;
    captionLabel: string;
    cancel: string;
    save: string;
    confirmDelete: string;
    uploadedMsg: string;
  };
  categories: {
    title: string;
    subtitle: string;
    editHeading: string;
    newHeading: string;
    namePlaceholder: string;
    slugPlaceholder: string;
    descPlaceholder: string;
    imagePlaceholder: string;
    rootOption: string;
    showInNav: string;
    sortOrderTitle: string;
    updateBtn: string;
    createBtn: string;
    cancel: string;
    colName: string;
    colSlug: string;
    colParent: string;
    colArticles: string;
    colAction: string;
    editBtn: string;
    confirmDelete: string;
  };
  authors: {
    title: string;
    subtitle: string;
    editHeading: string;
    newHeading: string;
    namePlaceholder: string;
    titlePlaceholder: string;
    bioPlaceholder: string;
    avatarPlaceholder: string;
    emailPlaceholder: string;
    chiefAuthorLabel: string;
    saveBtn: string;
    addBtn: string;
    cancel: string;
    chiefBadge: string;
    articlesCount: string;
    editBtn: string;
  };
  comments: {
    title: string;
    subtitle: string;
    moderationTitle: string;
    all: string;
    pending: string;
    approved: string;
    spam: string;
    rejected: string;
    articleLabel: string;
    approve: string;
    reject: string;
    markSpam: string;
    blockUser: string;
    deleteBtn: string;
    blockedTitle: string;
    unblock: string;
    contactsTitle: string;
    readStatus: string;
    markRead: string;
  };
  newsletter: {
    title: string;
    subtitle: string;
    sendTitle: string;
    subjectPlaceholder: string;
    sendBtn: string;
    sentMsg: string;
    subscribersTitle: string;
    exportCsv: string;
    colEmail: string;
    colName: string;
    colStatus: string;
    colAction: string;
    unsubscribeBtn: string;
    activateBtn: string;
    campaignsTitle: string;
    recipientsLabel: string;
  };
  settings: {
    title: string;
    subtitle: string;
    loading: string;
    savedMsg: string;
    brandSection: string;
    siteName: string;
    tagline: string;
    siteDescription: string;
    logoUrl: string;
    faviconUrl: string;
    contactSeoSection: string;
    contactEmail: string;
    phone: string;
    address: string;
    seoDefaultTitle: string;
    analyticsId: string;
    commentsEnabled: string;
    maintenanceMode: string;
    breakingTickerJson: string;
    socialLinksJson: string;
    footerContentJson: string;
    featuredConfigJson: string;
    adsenseSection: string;
    adsenseSubtitle: string;
    adsenseEnabled: string;
    adsenseAutoAds: string;
    adsensePublisherId: string;
    adsensePublisherPlaceholder: string;
    adsenseHomeSlot: string;
    adsenseInlineSlot: string;
    adsenseFooterSlot: string;
    adsenseAdsTxtPreview: string;
    saveAll: string;
  };
  users: {
    title: string;
    subtitle: string;
    newUserTitle: string;
    createdMsg: string;
    fullNamePlaceholder: string;
    emailPlaceholder: string;
    usernamePlaceholder: string;
    passwordPlaceholder: string;
    createBtn: string;
    colUser: string;
    colRole: string;
    colMfa: string;
    colStatus: string;
    colActions: string;
    mfaActive: string;
    mfaOff: string;
    statusActive: string;
    statusInactive: string;
    unlockBtn: string;
    blockBtn: string;
    activateBtn: string;
    rbacTitle: string;
  };
  security: {
    title: string;
    subtitle: string;
    credentialsTitle: string;
    credentialsDesc: string;
    currentPasswordLabel: string;
    newUsernameLabel: string;
    newUsernamePlaceholder: string;
    newPasswordLabel: string;
    newPasswordPlaceholder: string;
    updateCredentialsBtn: string;
    credentialsSaved: string;
    mfaTitle: string;
    mfaActive: string;
    mfaOff: string;
    mfaDesc: string;
    mfaStartBtn: string;
    mfaStep1: string;
    mfaManual: string;
    mfaRecoveryTitle: string;
    mfaCodePlaceholder: string;
    mfaConfirmBtn: string;
    mfaEnabledMsg: string;
    mfaDisableLabel: string;
    mfaCurrentPassPlaceholder: string;
    mfaDisableBtn: string;
    mfaDisabledMsg: string;
  };
  audit: {
    title: string;
    subtitle: string;
    allResources: string;
    auth: string;
    article: string;
    media: string;
    settings: string;
    user: string;
    colTime: string;
    colAction: string;
    colUser: string;
    colIp: string;
    colDetails: string;
    systemAnon: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    unauthorized: string;
    liveSectionTitle: string;
    liveActiveBadge: string;
    livePausedBadge: string;
    toggleLivePause: string;
    refreshNow: string;
    noLiveVisitors: string;
    preset24h: string;
    preset7d: string;
    preset30d: string;
    fromDate: string;
    toDate: string;
    searchPlaceholder: string;
    allDevices: string;
    desktop: string;
    mobile: string;
    tablet: string;
    unknown: string;
    allCountries: string;
    unknownCountry: string;
    allVisitorTypes: string;
    newVisitorsOnly: string;
    returningOnly: string;
    liveOnlyFilter: string;
    maskIpLabel: string;
    kpiActiveNow: string;
    kpiTotalVisits: string;
    kpiUniqueVisitors: string;
    kpiReturning: string;
    kpiPageviews: string;
    kpiAvgDuration: string;
    chartTrafficTitle: string;
    chartDevicesTitle: string;
    chartTopPagesTitle: string;
    chartGeoTitle: string;
    chartTechTitle: string;
    visitsLabel: string;
    pageviewsLabel: string;
    browsersTitle: string;
    osTitle: string;
    citiesTitle: string;
    countriesTitle: string;
    tableTitle: string;
    colDateTime: string;
    colIp: string;
    colLocation: string;
    colPagesViewed: string;
    colDuration: string;
    colDeviceTech: string;
    colVisitsFreq: string;
    unavailable: string;
    anonymizedBadge: string;
    newBadge: string;
    returningBadge: string;
    liveDot: string;
    viewJourney: string;
    hideJourney: string;
    kvkkTitle: string;
    kvkkDesc: string;
    kvkkAnonymize30: string;
    kvkkAnonymizeAll: string;
    kvkkPurge90: string;
    kvkkConfirmAnonymize: string;
    kvkkConfirmPurge: string;
    kvkkDone: string;
    noData: string;
  };
}

export const ADMIN_DICTIONARIES: Record<Lang, AdminDictionary> = {
  uz: {
    shell: {
      loading: "Xavfsiz CMS yuklanmoqda...",
      portalBadge: "CMS ADMIN PANEL",
      openMenuAria: "Admin menyuni ochish",
      switchThemeAria: "Mavzuni almashtirish",
      viewSite: "Saytni ko‘rish",
      logout: "Chiqish",
      light: "Yorug‘",
      dark: "Tungi",
      nav: {
        dashboard: "Boshqaruv paneli",
        articles: "Maqolalar",
        media: "Media kutubxona",
        categories: "Kategoriyalar",
        authors: "Mualliflar",
        comments: "Izohlar va murojaatlar",
        newsletter: "Newsletter",
        settings: "Sayt sozlamalari",
        users: "Foydalanuvchilar (RBAC)",
        security: "Xavfsizlik va parol",
        audit: "Audit jurnali",
        analytics: "Tashrifchilar tahlili",
      },
    },
    login: {
      eyebrow: "YASHIRIN TAHRIRIYAT VA CMS KIRISH PORTALI",
      title: "Boshqaruv paneliga kirish",
      subtitle: "Faqat yagona vakolatli boshqaruvchi uchun",
      securityNote: "Argon2id shifrlash, server RBAC nazorati va sessiya rotatsiyasi faol",
      identifierLabel: "Login",
      identifierPlaceholder: "Loginni kiriting",
      passwordLabel: "Parol",
      passwordPlaceholder: "••••••••••••",
      showPassword: "Ko‘rsatish",
      hidePassword: "Yashirish",
      submit: "Xavfsiz kirish",
      submitting: "Tekshirilmoqda...",
      forgotPassword: "Parolni unutdingizmi?",
      backToSite: "Asosiy sayt →",
      backToLogin: "← Kirish sahifasiga qaytish",
      resetTitle: "Parolni tiklash",
      resetDesc: "Administrator email manzilingizni kiriting. Tiklash havolasi xavfsiz pochta qutisiga yuboriladi.",
      resetEmailPlaceholder: "admin@example.com",
      resetSubmit: "Tiklash havolasini yuborish",
      resetSending: "Yuborilmoqda...",
      mfaTitle: "Ikki bosqichli tasdiqlash (MFA)",
      mfaDesc: "Authenticator ilovasidagi 6 xonali kodni yoki zaxira kodini kiriting.",
      mfaSubmit: "Tasdiqlash va kirish",
      mfaVerifying: "Tekshirilmoqda...",
      errGeneric: "Login yoki parol noto‘g‘ri.",
      errServer: "Server bilan aloqa xatoligi.",
      errMfa: "MFA kodi tasdiqlanmadi.",
      errNetwork: "Tarmoq xatoligi.",
    },
    resetPassword: {
      title: "Yangi parol o‘rnatish",
      success: "Parolingiz muvaffaqiyatli yangilandi.",
      goToLogin: "Kirish sahifasiga o‘tish",
      placeholder: "Yangi kuchli parol (kamida 10 belgi)",
      submit: "Parolni saqlash",
      loading: "Yuklanmoqda...",
      errGeneric: "Xatolik yuz berdi.",
    },
    dashboard: {
      title: "Boshqaruv paneli",
      subtitle: "TURAN MEDYA tahririyat statistikasi, kontent oqimi va xavfsizlik holati",
      newArticle: "Yangi maqola",
      loading: "Statistika yuklanmoqda...",
      close: "Yopish",
      kpiTotal: "Jami maqolalar",
      kpiPublished: "E’lon qilingan",
      kpiDraft: "Qoralamalar",
      kpiScheduled: "Rejalashtirilgan",
      kpiViews: "Umumiy ko‘rishlar",
      kpiSubscribers: "Faol obunachilar",
      byCategory: "Kategoriyalar bo‘yicha nashrlar",
      checkScheduled: "Rejalashtirilgan nashrlarni tekshirish",
      unitCount: "ta",
      byType: "Kontent turlari taqsimoti",
      typeNews: "Mustaqil yangiliklar",
      typeAnalysis: "Tahririy tahlillar",
      typeOpinion: "Shaxsiy fikrlar (Muallif qalamidan)",
      typeSponsored: "Homiylik materiallari",
      unreadContacts: "O‘qilmagan aloqa xabarlari:",
      topArticles: "Eng ko‘p o‘qilgan maqolalar",
      recentComments: "So‘nggi izohlar",
      all: "Barchasi",
      recentAudits: "Oxirgi harakatlar",
      journal: "Jurnal",
      systemUser: "Tizim",
    },
    articles: {
      title: "Maqolalarni boshqarish",
      subtitle: "Yangiliklar, tahlillar, mualliflik esselari va rejalashtirilgan nashrlar",
      newArticle: "Yangi maqola",
      newTitle: "Yangi maqola yaratish",
      newSubtitle: "Rich Text Editor, SEO va nashr sozlamalari",
      editTitle: "Maqolani tahrirlash",
      editSubtitle: "Versiyalar tarixi, SEO va nashr boshqaruvi",
      searchPlaceholder: "Sarlavha bo‘yicha qidirish...",
      allStatuses: "Barcha holatlar",
      statusPublished: "E’lon qilingan",
      statusDraft: "Qoralama",
      statusScheduled: "Rejalashtirilgan",
      statusUnpublished: "Vaqtincha olingan",
      statusArchived: "Arxivlangan",
      allTypes: "Barcha turlar",
      typeNews: "Yangilik",
      typeAnalysis: "Tahlil",
      typeOpinion: "Shaxsiy fikr",
      typeSponsored: "Homiylik",
      filterBtn: "Saralash",
      colTitle: "Sarlavha",
      colType: "Tur",
      colCategory: "Kategoriya",
      colAuthor: "Muallif",
      colStatus: "Holat",
      colViews: "Ko‘rishlar",
      colActions: "Amallar",
      loading: "Yuklanmoqda...",
      empty: "Maqolalar topilmadi.",
      edit: "Tahrirlash",
    },
    editor: {
      loading: "Maqola yuklanmoqda...",
      statusLabel: "Holat:",
      autosavedAt: "Avtomatik saqlandi:",
      preview: "Oldindan ko‘rish",
      saveDraft: "Qoralama saqlash",
      publishNow: "Darhol nashr qilish",
      unpublish: "Nashrdan olish",
      archive: "Arxivlash",
      deleteBtn: "O‘chirish",
      titleLabel: "Maqola sarlavhasi *",
      titlePlaceholder: "Maqola sarlavhasi...",
      excerptLabel: "Qisqacha tavsif (Lid) *",
      excerptPlaceholder: "Maqola mazmunining qisqacha xulosasi...",
      bodyLabel: "Asosiy matn *",
      sourcesTitle: "Manbalar va havolalar",
      addSource: "Manba qo‘shish",
      sourceNamePlaceholder: "Manba nomi",
      revisionsTitle: "Tahrirlar tarixi",
      versionPrefix: "Versiya #",
      restoreBtn: "Tiklash",
      classificationTitle: "Nashr va tasniflash",
      materialTypeLabel: "Material turi *",
      categoryLabel: "Kategoriya *",
      authorLabel: "Muallif *",
      tagsLabel: "Teglar (vergul bilan)",
      flagFeatured: "Bosh sahifa Asosiy mavzu",
      flagBreaking: "Tezkor yangiliklar lentasiga chiqarish",
      flagEditorsPick: "Muharrir tanlovi",
      flagAuthorColumn: "MUALLIF QALAMIDAN bo‘limida ko‘rsatish",
      scheduledLabel: "Rejalashtirilgan nashr vaqti",
      scheduleBtn: "Belgilangan vaqtda nashr qilish",
      coverTitle: "Muqova rasmi",
      uploadNewImage: "Yangi rasm yuklash",
      coverUrlPlaceholder: "Yoki rasm URL manzili",
      coverAltPlaceholder: "Rasm Alt Text (SEO uchun)",
      coverCaptionPlaceholder: "Rasm ostidagi izoh (Caption)",
      seoTitle: "SEO va Metadata",
      slugPlaceholder: "URL slug (avtomatik)",
      seoTitlePlaceholder: "SEO sarlavhasi",
      seoDescPlaceholder: "Meta tavsifi",
      ogImagePlaceholder: "Ijtimoiy tarmoqlar (OG) rasm URL",
      canonicalPlaceholder: "Canonical URL (ixtiyoriy)",
      changeSummaryPlaceholder: "Tahrir izohi (versiyalar tarixi uchun)",
      previewModalTitle: "MAQOLANI OLDINDAN KO‘RISH",
      close: "Yopish",
      deleteModalTitle: "Maqolani o‘chirishni tasdiqlang",
      deleteModalBody: "maqolasi arxivlanib o‘chiriladi. Davom etishni tasdiqlaysizmi?",
      cancel: "Bekor qilish",
      confirmDelete: "Ha, o‘chirish",
      savedMsg: "Maqola muvaffaqiyatli saqlandi",
      restoredMsg: "Tanlangan versiya tiklandi.",
    },
    media: {
      title: "Media kutubxonasi",
      subtitle: "Magic-byte tekshiruvi va SHA-256 dublikat nazoratiga ega xavfsiz fayl ombori",
      folderLabel: "Papka",
      altLabel: "Alt Text (ixtiyoriy)",
      altPlaceholder: "Rasm tavsifi",
      uploadBtn: "Rasm / Video yuklash",
      searchPlaceholder: "Fayl nomi yoki Alt Text bo‘yicha qidirish...",
      allFolders: "Barcha papkalar",
      searchBtn: "Qidirish",
      folderPrefix: "Papka:",
      edit: "Tahrirlash",
      editModalTitle: "Media tavsifini tahrirlash",
      captionLabel: "Izoh (Caption)",
      cancel: "Bekor",
      save: "Saqlash",
      confirmDelete: "Faylni o‘chirishni tasdiqlaysizmi?",
      uploadedMsg: "Fayl xavfsiz tekshiruvdan o‘tdi va kutubxonaga yuklandi.",
    },
    categories: {
      title: "Kategoriyalarni boshqarish",
      subtitle: "Asosiy bo‘limlar va ichki kategoriyalar ierarxiyasi",
      editHeading: "Kategoriyani tahrirlash",
      newHeading: "Yangi kategoriya",
      namePlaceholder: "Kategoriya nomi",
      slugPlaceholder: "Slug (ixtiyoriy)",
      descPlaceholder: "Tavsif",
      imagePlaceholder: "Kategoriya rasmi URL",
      rootOption: "Asosiy kategoriya (Ota yo‘q)",
      showInNav: "Navigatsiyada ko‘rsatish",
      sortOrderTitle: "Tartib raqami",
      updateBtn: "Yangilash",
      createBtn: "Yaratish",
      cancel: "Bekor",
      colName: "Nomi",
      colSlug: "Slug",
      colParent: "Ota kategoriya",
      colArticles: "Maqolalar",
      colAction: "Amal",
      editBtn: "Tahrir",
      confirmDelete: "Kategoriyani o‘chirishni tasdiqlaysizmi?",
    },
    authors: {
      title: "Mualliflarni boshqarish",
      subtitle: "Tahririyat mualliflari va ularning profil ma’lumotlari",
      editHeading: "Muallifni tahrirlash",
      newHeading: "Yangi muallif qo‘shish",
      namePlaceholder: "F.I.Sh.",
      titlePlaceholder: "Lavozimi / Ixtisosligi",
      bioPlaceholder: "Tarjimai hol...",
      avatarPlaceholder: "Profil rasmi URL",
      emailPlaceholder: "Email (ixtiyoriy)",
      chiefAuthorLabel: "Bosh muallif (MUALLIF QALAMIDAN)",
      saveBtn: "Saqlash",
      addBtn: "Qo‘shish",
      cancel: "Bekor",
      chiefBadge: "BOSH MUALLIF",
      articlesCount: "Maqolalar soni:",
      editBtn: "Tahrirlash",
    },
    comments: {
      title: "Izohlar va murojaatlar",
      subtitle: "Spam nazorati, foydalanuvchilarni bloklash va o‘quvchi murojaatlari",
      moderationTitle: "Izohlar moderatsiyasi",
      all: "Barchasi",
      pending: "Kutilmoqda",
      approved: "Tasdiqlangan",
      spam: "Spam",
      rejected: "Rad etilgan",
      articleLabel: "Maqola:",
      approve: "Tasdiqlash",
      reject: "Rad etish",
      markSpam: "Spam",
      blockUser: "Foydalanuvchini bloklash",
      deleteBtn: "O‘chirish",
      blockedTitle: "Bloklangan foydalanuvchilar",
      unblock: "Blokdan chiqarish",
      contactsTitle: "Aloqa sahifasidan kelgan murojaatlar",
      readStatus: "O‘qilgan",
      markRead: "O‘qilgan deb belgilash",
    },
    newsletter: {
      title: "Newsletter boshqaruvi",
      subtitle: "Obunachilar bazasi, CSV eksport va xabarnoma jo‘natish",
      sendTitle: "Xabarnoma yuborish",
      subjectPlaceholder: "Xabarnoma mavzusi",
      sendBtn: "Faol obunachilarga yuborish",
      sentMsg: "Xabarnoma muvaffaqiyatli jo‘natildi / navbatga olindi.",
      subscribersTitle: "Obunachilar",
      exportCsv: "CSV Eksport",
      colEmail: "Email",
      colName: "Ism",
      colStatus: "Holat",
      colAction: "Amal",
      unsubscribeBtn: "Bekor qilish",
      activateBtn: "Faollashtirish",
      campaignsTitle: "Yuborilgan kampaniyalar tarixi",
      recipientsLabel: "ta obunachi",
    },
    settings: {
      title: "Sayt sozlamalari",
      subtitle: "Brend, tezkor lenta, footer, SEO va texnik rejim boshqaruvi",
      loading: "Sozlamalar yuklanmoqda...",
      savedMsg: "Sayt sozlamalari muvaffaqiyatli saqlandi.",
      brandSection: "Brend va umumiy ma’lumotlar",
      siteName: "Sayt nomi",
      tagline: "Shior (Tagline)",
      siteDescription: "Sayt tavsifi",
      logoUrl: "Logotip URL",
      faviconUrl: "Favicon URL",
      contactSeoSection: "Aloqa, SEO va rejimlar",
      contactEmail: "Aloqa email",
      phone: "Telefon",
      address: "Manzil",
      seoDefaultTitle: "Standart SEO sarlavha",
      analyticsId: "Analytics ID (masalan: G-XXXX)",
      commentsEnabled: "Izohlarni yoqish",
      maintenanceMode: "Maintenance Mode (Texnik rejim)",
      breakingTickerJson: "Tezkor yangiliklar lentasi (JSON)",
      socialLinksJson: "Ijtimoiy tarmoqlar havolalari (JSON)",
      footerContentJson: "Footer tarkibi (JSON)",
      featuredConfigJson: "Bosh sahifa konfiguratsiyasi (JSON)",
      adsenseSection: "Google AdSense va Monetizatsiya",
      adsenseSubtitle: "AdSense Publisher ID kiritilganda <head>, /ads.txt va reklama joylari avtomatik faollashadi.",
      adsenseEnabled: "Google AdSense integratsiyasini yoqish",
      adsenseAutoAds: "Avtomatik reklamalar (Auto Ads)",
      adsensePublisherId: "AdSense Publisher ID (masalan: ca-pub-1234567890123456)",
      adsensePublisherPlaceholder: "ca-pub-XXXXXXXXXXXXXXXX",
      adsenseHomeSlot: "Bosh sahifa banner Slot ID (ixtiyoriy)",
      adsenseInlineSlot: "Maqola ichidagi Slot ID (ixtiyoriy)",
      adsenseFooterSlot: "Maqola ostidagi Slot ID (ixtiyoriy)",
      adsenseAdsTxtPreview: "/ads.txt natijasi:",
      saveAll: "Barcha sozlamalarni saqlash",
    },
    users: {
      title: "Foydalanuvchilar va RBAC",
      subtitle: "Super Admin, Administrator, Muharrir va Muallif ruxsatlarini boshqarish",
      newUserTitle: "Yangi xodim qo‘shish",
      createdMsg: "Foydalanuvchi muvaffaqiyatli yaratildi.",
      fullNamePlaceholder: "To‘liq ismi",
      emailPlaceholder: "Email",
      usernamePlaceholder: "Username",
      passwordPlaceholder: "Kuchli parol (kamida 10 belgi)",
      createBtn: "Hisob yaratish",
      colUser: "Xodim",
      colRole: "Rol",
      colMfa: "MFA",
      colStatus: "Holat",
      colActions: "Amallar",
      mfaActive: "Faol",
      mfaOff: "O‘chiq",
      statusActive: "Faol",
      statusInactive: "Nofaol",
      unlockBtn: "Ochish",
      blockBtn: "Bloklash",
      activateBtn: "Faollashtirish",
      rbacTitle: "Rollar va ruxsatlar matritsasi (RBAC)",
    },
    security: {
      title: "Xavfsizlik, Login va MFA",
      subtitle: "Foydalanuvchi nomi, kuchli parol va ikki bosqichli autentifikatsiya himoyasi",
      credentialsTitle: "Login va kuchli parolni sozlash",
      credentialsDesc: "Yangi administrator logini va kamida 10 belgili kuchli parol (katta/kichik harf va raqam) o‘rnating. Parollar Argon2id algoritmi bilan xeshlanadi.",
      currentPasswordLabel: "Joriy parol *",
      newUsernameLabel: "Yangi foydalanuvchi nomi (ixtiyoriy)",
      newUsernamePlaceholder: "Masalan: turan.admin",
      newPasswordLabel: "Yangi kuchli parol (ixtiyoriy)",
      newPasswordPlaceholder: "Kamida 10 belgi (A-z, 0-9)",
      updateCredentialsBtn: "Login va parolni yangilash",
      credentialsSaved: "Kirish ma’lumotlari muvaffaqiyatli yangilandi.",
      mfaTitle: "Ikki bosqichli autentifikatsiya (MFA / TOTP)",
      mfaActive: "FAOL",
      mfaOff: "O‘CHIQ",
      mfaDesc: "Google Authenticator, Microsoft Authenticator yoki 1Password ilovalari orqali hisobingizni qo‘shimcha himoyalang.",
      mfaStartBtn: "MFA ni sozlashni boshlash",
      mfaStep1: "1. QR kodni Authenticator ilovasida skanerlang",
      mfaManual: "Yoki qo‘lda kiriting:",
      mfaRecoveryTitle: "Zaxira (Recovery) kodlarni xavfsiz joyda saqlang:",
      mfaCodePlaceholder: "6 xonali kodni kiriting",
      mfaConfirmBtn: "Tasdiqlash",
      mfaEnabledMsg: "Ikki bosqichli tasdiqlash (TOTP MFA) muvaffaqiyatli faollashtirildi.",
      mfaDisableLabel: "MFA ni o‘chirish (parol talab qilinadi):",
      mfaCurrentPassPlaceholder: "Joriy parolingiz",
      mfaDisableBtn: "O‘chirish",
      mfaDisabledMsg: "MFA o‘chirildi.",
    },
    audit: {
      title: "Xavfsizlik audit jurnali",
      subtitle: "Administrator harakatlari, autentifikatsiya urinishlari va tizim o‘zgarishlari",
      allResources: "Barcha resurslar",
      auth: "Autentifikatsiya",
      article: "Maqolalar",
      media: "Media",
      settings: "Sozlamalar",
      user: "Foydalanuvchilar",
      colTime: "Vaqt",
      colAction: "Harakat",
      colUser: "Foydalanuvchi",
      colIp: "IP manzil",
      colDetails: "Tafsilot",
      systemAnon: "Tizim / Anonim",
    },
    analytics: {
      title: "Tashrifchilar tahlili va kuzatuv tizimi",
      subtitle: "Real vaqt monitoringi, geografiya, qurilmalar, ko‘rilgan sahifalar va KVKK nazorati",
      unauthorized: "Bu bo‘limga faqat vakolatli Super Admin kirishi mumkin.",
      liveSectionTitle: "Real vaqtdagi faol tashrifchilar (oxirgi 3 daqiqa)",
      liveActiveBadge: "JONLI",
      livePausedBadge: "PAUZA",
      toggleLivePause: "Jonli yangilanish",
      refreshNow: "Yangilash",
      noLiveVisitors: "Hozircha faol tashrifchi yo‘q.",
      preset24h: "24 soat",
      preset7d: "7 kun",
      preset30d: "30 kun",
      fromDate: "Boshlanish",
      toDate: "Tugash",
      searchPlaceholder: "IP, davlat, shahar, sahifa, brauzer qidirish...",
      allDevices: "Barcha qurilmalar",
      desktop: "Kompyuter",
      mobile: "Telefon",
      tablet: "Planshet",
      unknown: "Mavjud emas",
      allCountries: "Barcha davlatlar",
      unknownCountry: "Joylashuv mavjud emas",
      allVisitorTypes: "Barcha tashrifchilar",
      newVisitorsOnly: "Yangi tashrifchilar",
      returningOnly: "Takror tashriflar",
      liveOnlyFilter: "Faqat hozir faollar",
      maskIpLabel: "KVKK IP maskasi",
      kpiActiveNow: "Hozir saytda",
      kpiTotalVisits: "Jami tashriflar",
      kpiUniqueVisitors: "Yagona tashrifchilar",
      kpiReturning: "Takror tashriflar",
      kpiPageviews: "Sahifa / maqola ko‘rishlari",
      kpiAvgDuration: "O‘rtacha bo‘lish vaqti",
      chartTrafficTitle: "Tashrif va sahifa ko‘rishlari dinamikasi",
      chartDevicesTitle: "Qurilmalar taqsimoti",
      chartTopPagesTitle: "Eng ko‘p ko‘rilgan sahifa va maqolalar",
      chartGeoTitle: "Davlat va shaharlar bo‘yicha taqsimot",
      chartTechTitle: "Brauzerlar va operatsion tizimlar",
      visitsLabel: "Tashrif",
      pageviewsLabel: "Ko‘rish",
      browsersTitle: "Brauzerlar",
      osTitle: "Operatsion tizimlar",
      citiesTitle: "Shaharlar",
      countriesTitle: "Davlatlar",
      tableTitle: "Tashrifchilar jurnali",
      colDateTime: "Sana va vaqt",
      colIp: "IP manzil",
      colLocation: "Davlat / Hudud / Shahar",
      colPagesViewed: "Ko‘rilgan sahifa va maqolalar",
      colDuration: "Saytdagi vaqt",
      colDeviceTech: "Qurilma / Brauzer / OT",
      colVisitsFreq: "Tashriflar",
      unavailable: "Mavjud emas",
      anonymizedBadge: "Anonimlashtirilgan",
      newBadge: "Yangi",
      returningBadge: "Takror",
      liveDot: "Jonli",
      viewJourney: "Yo‘nalishni ochish",
      hideJourney: "Yopish",
      kvkkTitle: "KVKK va Maxfiylik boshqaruvi",
      kvkkDesc: "DNT/opt-out signallari hurmat qilinadi; taxminiy IP yoki joylashuv saqlanmaydi. Eski yozuvlarni istalgan payt anonimlashtirish yoki tozalash mumkin.",
      kvkkAnonymize30: "30+ kunlik IP larni anonimlashtirish",
      kvkkAnonymizeAll: "Barcha IP larni anonimlashtirish",
      kvkkPurge90: "90+ kunlik eski yozuvlarni o‘chirish",
      kvkkConfirmAnonymize: "Tanlangan davrdagi IP manzillar doimiy o‘chirilib anonimlashtiriladi. Davom etasizmi?",
      kvkkConfirmPurge: "90 kundan eski tashrif jurnallari butunlay o‘chiriladi. Davom etasizmi?",
      kvkkDone: "KVKK amaliyoti bajarildi. Qayta ishlangan yozuvlar:",
      noData: "Tanlangan filtrlar bo‘yicha ma’lumot topilmadi.",
    },
  },
  tr: {
    shell: {
      loading: "Güvenli CMS yükleniyor...",
      portalBadge: "CMS YÖNETİM PANELİ",
      openMenuAria: "Yönetim menüsünü aç",
      switchThemeAria: "Tema modunu değiştir",
      viewSite: "Siteyi Görüntüle",
      logout: "Çıkış",
      light: "Açık",
      dark: "Karanlık",
      nav: {
        dashboard: "Kontrol Paneli",
        articles: "Makaleler",
        media: "Medya Kütüphanesi",
        categories: "Kategoriler",
        authors: "Yazarlar",
        comments: "Yorumlar ve Mesajlar",
        newsletter: "Bülten",
        settings: "Site Ayarları",
        users: "Kullanıcılar (RBAC)",
        security: "Güvenlik ve Şifre",
        audit: "Denetim Kayıtları",
        analytics: "Ziyaretçi Analizi",
      },
    },
    login: {
      eyebrow: "ÖZEL YÖNETİM VE EDİTORYAL GİRİŞ PORTALI",
      title: "Yönetim Paneli Girişi",
      subtitle: "Yalnızca tek yetkili yönetici için",
      securityNote: "Argon2id şifreleme, sunucu taraflı RBAC yetki kontrolü ve güvenli oturum aktif",
      identifierLabel: "Login (Kullanıcı Adı)",
      identifierPlaceholder: "Kullanıcı adınızı girin",
      passwordLabel: "Parola",
      passwordPlaceholder: "••••••••••••",
      showPassword: "Göster",
      hidePassword: "Gizle",
      submit: "Güvenli Giriş Yap",
      submitting: "Doğrulanıyor...",
      forgotPassword: "Parolamı unuttum",
      backToSite: "Ana Siteye Dön →",
      backToLogin: "← Giriş ekranına dön",
      resetTitle: "Parola Sıfırlama",
      resetDesc: "Yönetici e-posta adresinizi girin. Sıfırlama bağlantısı güvenli posta kutusuna gönderilir.",
      resetEmailPlaceholder: "admin@example.com",
      resetSubmit: "Sıfırlama Bağlantısı Gönder",
      resetSending: "Gönderiliyor...",
      mfaTitle: "İki Aşamalı Doğrulama (MFA)",
      mfaDesc: "Authenticator uygulamasındaki 6 haneli kodu veya kurtarma kodunu girin.",
      mfaSubmit: "Doğrula ve Giriş Yap",
      mfaVerifying: "Doğrulanıyor...",
      errGeneric: "Kullanıcı adı veya parola hatalı.",
      errServer: "Sunucu bağlantı hatası.",
      errMfa: "MFA kodu doğrulanamadı.",
      errNetwork: "Ağ hatası.",
    },
    resetPassword: {
      title: "Yeni Parola Belirle",
      success: "Parolanız başarıyla güncellendi.",
      goToLogin: "Giriş Sayfasına Git",
      placeholder: "Yeni güçlü parola (en az 10 karakter)",
      submit: "Parolayı Kaydet",
      loading: "Yükleniyor...",
      errGeneric: "Bir hata oluştu.",
    },
    dashboard: {
      title: "Kontrol Paneli",
      subtitle: "TURAN MEDYA editöryal istatistikleri, içerik akışı ve güvenlik durumu",
      newArticle: "Yeni Makale",
      loading: "İstatistikler yükleniyor...",
      close: "Kapat",
      kpiTotal: "Toplam Makale",
      kpiPublished: "Yayımlanan",
      kpiDraft: "Taslaklar",
      kpiScheduled: "Zamanlanmış",
      kpiViews: "Toplam Okuma",
      kpiSubscribers: "Aktif Aboneler",
      byCategory: "Kategorilere Göre Yayınlar",
      checkScheduled: "Zamanlanmış Yayınları Kontrol Et",
      unitCount: "adet",
      byType: "İçerik Türü Dağılımı",
      typeNews: "Bağımsız Haberler",
      typeAnalysis: "Editöryal Analizler",
      typeOpinion: "Kişisel Görüşler (Yazarın Kaleminden)",
      typeSponsored: "Sponsorlu İçerikler",
      unreadContacts: "Okunmamış iletişim mesajları:",
      topArticles: "En Çok Okunan Makaleler",
      recentComments: "Son Yorumlar",
      all: "Tümü",
      recentAudits: "Son İşlemler",
      journal: "Günlük",
      systemUser: "Sistem",
    },
    articles: {
      title: "Makale Yönetimi",
      subtitle: "Haberler, analizler, köşe yazıları ve zamanlanmış yayınlar",
      newArticle: "Yeni Makale",
      newTitle: "Yeni Makale Oluştur",
      newSubtitle: "Zengin Metin Editörü, SEO ve yayın ayarları",
      editTitle: "Makaleyi Düzenle",
      editSubtitle: "Sürüm geçmişi, SEO ve yayın yönetimi",
      searchPlaceholder: "Başlığa göre ara...",
      allStatuses: "Tüm durumlar",
      statusPublished: "Yayımlandı",
      statusDraft: "Taslak",
      statusScheduled: "Zamanlanmış",
      statusUnpublished: "Yayından Kaldırıldı",
      statusArchived: "Arşivlendi",
      allTypes: "Tüm türler",
      typeNews: "Haber",
      typeAnalysis: "Analiz",
      typeOpinion: "Kişisel Görüş",
      typeSponsored: "Sponsorlu",
      filterBtn: "Filtrele",
      colTitle: "Başlık",
      colType: "Tür",
      colCategory: "Kategori",
      colAuthor: "Yazar",
      colStatus: "Durum",
      colViews: "Okunma",
      colActions: "İşlemler",
      loading: "Yükleniyor...",
      empty: "Makale bulunamadı.",
      edit: "Düzenle",
    },
    editor: {
      loading: "Makale yükleniyor...",
      statusLabel: "Durum:",
      autosavedAt: "Otomatik kaydedildi:",
      preview: "Önizleme",
      saveDraft: "Taslak Kaydet",
      publishNow: "Hemen Yayımla",
      unpublish: "Yayından Kaldır",
      archive: "Arşivle",
      deleteBtn: "Sil",
      titleLabel: "Makale Başlığı *",
      titlePlaceholder: "Makale başlığı...",
      excerptLabel: "Kısa Özet (Spot) *",
      excerptPlaceholder: "Makale içeriğinin kısa özeti...",
      bodyLabel: "Ana Metin *",
      sourcesTitle: "Kaynaklar ve Bağlantılar",
      addSource: "Kaynak Ekle",
      sourceNamePlaceholder: "Kaynak adı",
      revisionsTitle: "Düzenleme Geçmişi",
      versionPrefix: "Sürüm #",
      restoreBtn: "Geri Yükle",
      classificationTitle: "Yayın ve Sınıflandırma",
      materialTypeLabel: "İçerik Türü *",
      categoryLabel: "Kategori *",
      authorLabel: "Yazar *",
      tagsLabel: "Etiketler (virgülle)",
      flagFeatured: "Ana Sayfa Manşet Haberi",
      flagBreaking: "Son Dakika bandında göster",
      flagEditorsPick: "Editörün Seçimi",
      flagAuthorColumn: "YAZARIN KALEMİNDEN bölümünde göster",
      scheduledLabel: "Zamanlanmış Yayın Tarihi",
      scheduleBtn: "Belirlenen Zamanda Yayımla",
      coverTitle: "Kapak Görseli",
      uploadNewImage: "Yeni Görsel Yükle",
      coverUrlPlaceholder: "Veya görsel URL adresi",
      coverAltPlaceholder: "Görsel Alt Metni (SEO)",
      coverCaptionPlaceholder: "Görsel altı açıklaması",
      seoTitle: "SEO ve Meta Veriler",
      slugPlaceholder: "URL slug (otomatik)",
      seoTitlePlaceholder: "SEO başlığı",
      seoDescPlaceholder: "Meta açıklaması",
      ogImagePlaceholder: "Sosyal medya (OG) görsel URL",
      canonicalPlaceholder: "Canonical URL (isteğe bağlı)",
      changeSummaryPlaceholder: "Düzenleme notu (sürüm geçmişi için)",
      previewModalTitle: "MAKALE ÖNİZLEMESİ",
      close: "Kapat",
      deleteModalTitle: "Makale Silme Onayı",
      deleteModalBody: "makalesi arşivlenip silinecek. Devam etmek istiyor musunuz?",
      cancel: "İptal",
      confirmDelete: "Evet, Sil",
      savedMsg: "Makale başarıyla kaydedildi",
      restoredMsg: "Seçilen sürüm geri yüklendi.",
    },
    media: {
      title: "Medya Kütüphanesi",
      subtitle: "Magic-byte doğrulama ve SHA-256 kopya kontrollü güvenli dosya deposu",
      folderLabel: "Klasör",
      altLabel: "Alt Metin (isteğe bağlı)",
      altPlaceholder: "Görsel açıklaması",
      uploadBtn: "Görsel / Video Yükle",
      searchPlaceholder: "Dosya adı veya Alt Metin ile ara...",
      allFolders: "Tüm klasörler",
      searchBtn: "Ara",
      folderPrefix: "Klasör:",
      edit: "Düzenle",
      editModalTitle: "Medya Bilgisini Düzenle",
      captionLabel: "Açıklama",
      cancel: "İptal",
      save: "Kaydet",
      confirmDelete: "Dosyayı silmek istediğinize emin misiniz?",
      uploadedMsg: "Dosya güvenlik taramasından geçti ve kütüphaneye yüklendi.",
    },
    categories: {
      title: "Kategori Yönetimi",
      subtitle: "Ana bölümler ve alt kategori hiyerarşisi",
      editHeading: "Kategoriyi Düzenle",
      newHeading: "Yeni Kategori",
      namePlaceholder: "Kategori adı",
      slugPlaceholder: "Slug (isteğe bağlı)",
      descPlaceholder: "Açıklama",
      imagePlaceholder: "Kategori görseli URL",
      rootOption: "Ana Kategori (Üst yok)",
      showInNav: "Menüde göster",
      sortOrderTitle: "Sıra numarası",
      updateBtn: "Güncelle",
      createBtn: "Oluştur",
      cancel: "İptal",
      colName: "Ad",
      colSlug: "Slug",
      colParent: "Üst Kategori",
      colArticles: "Makaleler",
      colAction: "İşlem",
      editBtn: "Düzenle",
      confirmDelete: "Kategoriyi silmek istediğinize emin misiniz?",
    },
    authors: {
      title: "Yazar Yönetimi",
      subtitle: "Editöryal yazarlar ve profil bilgileri",
      editHeading: "Yazarı Düzenle",
      newHeading: "Yeni Yazar Ekle",
      namePlaceholder: "Ad Soyad",
      titlePlaceholder: "Unvan / Uzmanlık",
      bioPlaceholder: "Biyografi...",
      avatarPlaceholder: "Profil görseli URL",
      emailPlaceholder: "E-posta (isteğe bağlı)",
      chiefAuthorLabel: "Başyazar (YAZARIN KALEMİNDEN)",
      saveBtn: "Kaydet",
      addBtn: "Ekle",
      cancel: "İptal",
      chiefBadge: "BAŞYAZAR",
      articlesCount: "Makale sayısı:",
      editBtn: "Düzenle",
    },
    comments: {
      title: "Yorumlar ve Mesajlar",
      subtitle: "Spam denetimi, kullanıcı engelleme ve okur mesajları",
      moderationTitle: "Yorum Moderasyonu",
      all: "Tümü",
      pending: "Bekleyenler",
      approved: "Onaylananlar",
      spam: "Spam",
      rejected: "Reddedilenler",
      articleLabel: "Makale:",
      approve: "Onayla",
      reject: "Reddet",
      markSpam: "Spam",
      blockUser: "Kullanıcıyı Engelle",
      deleteBtn: "Sil",
      blockedTitle: "Engellenen Kullanıcılar",
      unblock: "Engeli Kaldır",
      contactsTitle: "İletişim Formundan Gelen Mesajlar",
      readStatus: "Okundu",
      markRead: "Okundu İşaretle",
    },
    newsletter: {
      title: "Bülten Yönetimi",
      subtitle: "Abone veritabanı, CSV dışa aktarım ve bülten gönderimi",
      sendTitle: "Bülten Gönder",
      subjectPlaceholder: "Bülten konusu",
      sendBtn: "Aktif Abonelere Gönder",
      sentMsg: "Bülten başarıyla gönderildi / kuyruğa alındı.",
      subscribersTitle: "Aboneler",
      exportCsv: "CSV Dışa Aktar",
      colEmail: "E-posta",
      colName: "Ad",
      colStatus: "Durum",
      colAction: "İşlem",
      unsubscribeBtn: "İptal Et",
      activateBtn: "Etkinleştir",
      campaignsTitle: "Gönderilen Kampanya Geçmişi",
      recipientsLabel: "abone",
    },
    settings: {
      title: "Site Ayarları",
      subtitle: "Marka, son dakika bandı, alt bilgi, SEO ve bakım modu yönetimi",
      loading: "Ayarlar yükleniyor...",
      savedMsg: "Site ayarları başarıyla kaydedildi.",
      brandSection: "Marka ve Genel Bilgiler",
      siteName: "Site Adı",
      tagline: "Slogan",
      siteDescription: "Site Açıklaması",
      logoUrl: "Logo URL",
      faviconUrl: "Favicon URL",
      contactSeoSection: "İletişim, SEO ve Modlar",
      contactEmail: "İletişim E-posta",
      phone: "Telefon",
      address: "Adres",
      seoDefaultTitle: "Varsayılan SEO Başlığı",
      analyticsId: "Analytics ID (örn: G-XXXX)",
      commentsEnabled: "Yorumları etkinleştir",
      maintenanceMode: "Bakım Modu (Maintenance Mode)",
      breakingTickerJson: "Son Dakika Bandı (JSON)",
      socialLinksJson: "Sosyal Medya Bağlantıları (JSON)",
      footerContentJson: "Alt Bilgi İçeriği (JSON)",
      featuredConfigJson: "Ana Sayfa Yapılandırması (JSON)",
      adsenseSection: "Google AdSense ve Gelir Yönetimi",
      adsenseSubtitle: "Publisher ID girildiğinde <head> doğrulama kodu, /ads.txt ve reklam alanları otomatik etkinleşir.",
      adsenseEnabled: "Google AdSense entegrasyonunu etkinleştir",
      adsenseAutoAds: "Otomatik Reklamlar (Auto Ads)",
      adsensePublisherId: "AdSense Publisher ID (örn: ca-pub-1234567890123456)",
      adsensePublisherPlaceholder: "ca-pub-XXXXXXXXXXXXXXXX",
      adsenseHomeSlot: "Ana Sayfa Banner Slot ID (isteğe bağlı)",
      adsenseInlineSlot: "Makale İçi Slot ID (isteğe bağlı)",
      adsenseFooterSlot: "Makale Altı Slot ID (isteğe bağlı)",
      adsenseAdsTxtPreview: "/ads.txt çıktısı:",
      saveAll: "Tüm Ayarları Kaydet",
    },
    users: {
      title: "Kullanıcılar ve RBAC",
      subtitle: "Süper Yönetici, Yönetici, Editör ve Yazar yetkilerinin yönetimi",
      newUserTitle: "Yeni Personel Ekle",
      createdMsg: "Kullanıcı başarıyla oluşturuldu.",
      fullNamePlaceholder: "Ad Soyad",
      emailPlaceholder: "E-posta",
      usernamePlaceholder: "Kullanıcı Adı",
      passwordPlaceholder: "Güçlü parola (en az 10 karakter)",
      createBtn: "Hesap Oluştur",
      colUser: "Personel",
      colRole: "Rol",
      colMfa: "MFA",
      colStatus: "Durum",
      colActions: "İşlemler",
      mfaActive: "Aktif",
      mfaOff: "Kapalı",
      statusActive: "Aktif",
      statusInactive: "Pasif",
      unlockBtn: "Kilidi Aç",
      blockBtn: "Engelle",
      activateBtn: "Etkinleştir",
      rbacTitle: "Roller ve İzinler Matrisi (RBAC)",
    },
    security: {
      title: "Güvenlik, Giriş ve MFA",
      subtitle: "Kullanıcı adı, güçlü parola ve iki aşamalı doğrulama koruması",
      credentialsTitle: "Kullanıcı Adı ve Güçlü Parola Yapılandırması",
      credentialsDesc: "Yeni yönetici kullanıcı adı ve en az 10 karakterli güçlü parola (büyük/küçük harf ve rakam) belirleyin. Parolalar Argon2id ile güvenli şekilde hashlenir.",
      currentPasswordLabel: "Mevcut Parola *",
      newUsernameLabel: "Yeni Kullanıcı Adı (isteğe bağlı)",
      newUsernamePlaceholder: "Örn: turan.admin",
      newPasswordLabel: "Yeni Güçlü Parola (isteğe bağlı)",
      newPasswordPlaceholder: "En az 10 karakter (A-z, 0-9)",
      updateCredentialsBtn: "Giriş Bilgilerini Güncelle",
      credentialsSaved: "Kullanıcı adı ve parola başarıyla güncellendi.",
      mfaTitle: "İki Aşamalı Doğrulama (MFA / TOTP)",
      mfaActive: "AKTİF",
      mfaOff: "KAPALI",
      mfaDesc: "Google Authenticator, Microsoft Authenticator veya 1Password ile hesabınızı ek koruma altına alın.",
      mfaStartBtn: "MFA Kurulumunu Başlat",
      mfaStep1: "1. QR kodu Authenticator uygulamanızla tarayın",
      mfaManual: "Veya elle girin:",
      mfaRecoveryTitle: "Kurtarma kodlarını güvenli bir yerde saklayın:",
      mfaCodePlaceholder: "6 haneli kodu girin",
      mfaConfirmBtn: "Onayla",
      mfaEnabledMsg: "İki aşamalı doğrulama (TOTP MFA) başarıyla etkinleştirildi.",
      mfaDisableLabel: "MFA'yı devre dışı bırak (parola gerekir):",
      mfaCurrentPassPlaceholder: "Mevcut parolanız",
      mfaDisableBtn: "Devre Dışı Bırak",
      mfaDisabledMsg: "MFA devre dışı bırakıldı.",
    },
    audit: {
      title: "Güvenlik Denetim Kayıtları",
      subtitle: "Yönetici işlemleri, giriş denemeleri ve sistem değişiklikleri",
      allResources: "Tüm kaynaklar",
      auth: "Kimlik Doğrulama",
      article: "Makaleler",
      media: "Medya",
      settings: "Ayarlar",
      user: "Kullanıcılar",
      colTime: "Zaman",
      colAction: "İşlem",
      colUser: "Kullanıcı",
      colIp: "IP Adresi",
      colDetails: "Detaylar",
      systemAnon: "Sistem / Anonim",
    },
    analytics: {
      title: "Ziyaretçi Analiz ve Takip Sistemi",
      subtitle: "Gerçek zamanlı ziyaretçi akışı, konum, cihaz/tarayıcı, okunan sayfalar ve KVKK kontrolü",
      unauthorized: "Bu bölüme yalnızca yetkili ana yönetici (Super Admin) erişebilir.",
      liveSectionTitle: "Gerçek Zamanlı Aktif Ziyaretçiler (Son 3 Dakika)",
      liveActiveBadge: "CANLI",
      livePausedBadge: "DURAKLATILDI",
      toggleLivePause: "Canlı Takip",
      refreshNow: "Yenile",
      noLiveVisitors: "Şu anda aktif ziyaretçi bulunmuyor.",
      preset24h: "Son 24 Saat",
      preset7d: "Son 7 Gün",
      preset30d: "Son 30 Gün",
      fromDate: "Başlangıç",
      toDate: "Bitiş",
      searchPlaceholder: "IP, ülke, şehir, sayfa, makale, tarayıcı ara...",
      allDevices: "Tüm Cihazlar",
      desktop: "Bilgisayar",
      mobile: "Telefon",
      tablet: "Tablet",
      unknown: "Mevcut değil",
      allCountries: "Tüm Ülkeler",
      unknownCountry: "Konum Mevcut Değil",
      allVisitorTypes: "Tüm Ziyaretçiler",
      newVisitorsOnly: "Yeni Ziyaretçiler",
      returningOnly: "Tekrar Ziyaretler",
      liveOnlyFilter: "Yalnızca Şu An Aktifler",
      maskIpLabel: "KVKK IP Maskesi",
      kpiActiveNow: "Şu An Aktif",
      kpiTotalVisits: "Toplam Ziyaret",
      kpiUniqueVisitors: "Tekil Ziyaretçi",
      kpiReturning: "Tekrar Ziyaret",
      kpiPageviews: "Sayfa / Makale Görüntüleme",
      kpiAvgDuration: "Ort. Sitede Kalma",
      chartTrafficTitle: "Ziyaret ve Sayfa Görüntüleme Grafiği",
      chartDevicesTitle: "Cihaz Türü Dağılımı",
      chartTopPagesTitle: "En Çok Görüntülenen Sayfalar ve Makaleler",
      chartGeoTitle: "Ülke ve Şehir Dağılımı",
      chartTechTitle: "Tarayıcı ve İşletim Sistemi Dağılımı",
      visitsLabel: "Ziyaret",
      pageviewsLabel: "Görüntüleme",
      browsersTitle: "Tarayıcılar",
      osTitle: "İşletim Sistemleri",
      citiesTitle: "Şehirler",
      countriesTitle: "Ülkeler",
      tableTitle: "Ziyaretçi Kayıtları",
      colDateTime: "Tarih ve Saat",
      colIp: "IP Adresi",
      colLocation: "Ülke / Bölge / Şehir",
      colPagesViewed: "Görüntülenen Sayfa ve Makaleler",
      colDuration: "Geçirdiği Süre",
      colDeviceTech: "Cihaz / Tarayıcı / İS",
      colVisitsFreq: "Ziyaret Sayısı",
      unavailable: "Mevcut değil",
      anonymizedBadge: "Anonimleştirildi",
      newBadge: "Yeni",
      returningBadge: "Tekrar",
      liveDot: "Canlı",
      viewJourney: "Sayfaları Gör",
      hideJourney: "Gizle",
      kvkkTitle: "KVKK ve Gizlilik Uyumluluğu",
      kvkkDesc: "DNT ve opt-out tercihleri korunur; eksik IP veya konum bilgileri asla tahmin edilmez. Eski kayıtları KVKK gereği anonimleştirebilir veya silebilirsiniz.",
      kvkkAnonymize30: "30+ Günlük IP'leri Anonimleştir",
      kvkkAnonymizeAll: "Tüm IP'leri Anonimleştir",
      kvkkPurge90: "90+ Günlük Kayıtları Sil",
      kvkkConfirmAnonymize: "Seçili dönemdeki IP adresleri kalıcı olarak anonimleştirilecektir. Onaylıyor musunuz?",
      kvkkConfirmPurge: "90 günden eski ziyaretçi kayıtları kalıcı olarak silinecektir. Onaylıyor musunuz?",
      kvkkDone: "KVKK işlemi tamamlandı. Etkilenen kayıt:",
      noData: "Seçilen filtrelere uygun ziyaretçi kaydı bulunamadı.",
    },
  },
  ru: {
    shell: {
      loading: "Загрузка защищённой CMS...",
      portalBadge: "ПАНЕЛЬ УПРАВЛЕНИЯ CMS",
      openMenuAria: "Открыть меню администратора",
      switchThemeAria: "Переключить тему",
      viewSite: "Открыть сайт",
      logout: "Выход",
      light: "Светлая",
      dark: "Тёмная",
      nav: {
        dashboard: "Панель управления",
        articles: "Статьи",
        media: "Медиатека",
        categories: "Категории",
        authors: "Авторы",
        comments: "Комментарии и обращения",
        newsletter: "Рассылка",
        settings: "Настройки сайта",
        users: "Пользователи (RBAC)",
        security: "Безопасность и пароль",
        audit: "Журнал аудита",
        analytics: "Аналитика посетителей",
      },
    },
    login: {
      eyebrow: "ЗАКРЫТЫЙ РЕДАКЦИОННЫЙ ПОРТАЛ УПРАВЛЕНИЯ",
      title: "Вход в панель администратора",
      subtitle: "Только для единственного главного администратора",
      securityNote: "Хэширование Argon2id, серверный контроль RBAC и защищённые сессии активны",
      identifierLabel: "Логин",
      identifierPlaceholder: "Введите логин",
      passwordLabel: "Пароль",
      passwordPlaceholder: "••••••••••••",
      showPassword: "Показать",
      hidePassword: "Скрыть",
      submit: "Безопасный вход",
      submitting: "Проверка...",
      forgotPassword: "Забыли пароль?",
      backToSite: "На сайт →",
      backToLogin: "← Вернуться ко входу",
      resetTitle: "Сброс пароля",
      resetDesc: "Введите email администратора. Ссылка для восстановления будет отправлена в защищённый ящик.",
      resetEmailPlaceholder: "admin@example.com",
      resetSubmit: "Отправить ссылку",
      resetSending: "Отправка...",
      mfaTitle: "Двухфакторная аутентификация (MFA)",
      mfaDesc: "Введите 6-значный код из приложения Authenticator или резервный код.",
      mfaSubmit: "Подтвердить и войти",
      mfaVerifying: "Проверка...",
      errGeneric: "Неверный логин или пароль.",
      errServer: "Ошибка связи с сервером.",
      errMfa: "Код MFA не подтверждён.",
      errNetwork: "Ошибка сети.",
    },
    resetPassword: {
      title: "Установка нового пароля",
      success: "Ваш пароль успешно обновлён.",
      goToLogin: "Перейти ко входу",
      placeholder: "Новый надёжный пароль (минимум 10 символов)",
      submit: "Сохранить пароль",
      loading: "Загрузка...",
      errGeneric: "Произошла ошибка.",
    },
    dashboard: {
      title: "Панель управления",
      subtitle: "Редакционная статистика TURAN MEDYA, поток контента и безопасность",
      newArticle: "Новая статья",
      loading: "Загрузка статистики...",
      close: "Закрыть",
      kpiTotal: "Всего статей",
      kpiPublished: "Опубликовано",
      kpiDraft: "Черновики",
      kpiScheduled: "Запланировано",
      kpiViews: "Всего просмотров",
      kpiSubscribers: "Активные подписчики",
      byCategory: "Публикации по категориям",
      checkScheduled: "Проверить отложенные публикации",
      unitCount: "шт.",
      byType: "Распределение по типам",
      typeNews: "Независимые новости",
      typeAnalysis: "Редакционная аналитика",
      typeOpinion: "Личные мнения (Колонка автора)",
      typeSponsored: "Партнёрские материалы",
      unreadContacts: "Непрочитанные сообщения:",
      topArticles: "Самые читаемые статьи",
      recentComments: "Последние комментарии",
      all: "Все",
      recentAudits: "Последние действия",
      journal: "Журнал",
      systemUser: "Система",
    },
    articles: {
      title: "Управление статьями",
      subtitle: "Новости, аналитика, авторские эссе и отложенные публикации",
      newArticle: "Новая статья",
      newTitle: "Создать статью",
      newSubtitle: "Редактор, SEO и параметры публикации",
      editTitle: "Редактировать статью",
      editSubtitle: "История версий, SEO и публикация",
      searchPlaceholder: "Поиск по заголовку...",
      allStatuses: "Все статусы",
      statusPublished: "Опубликована",
      statusDraft: "Черновик",
      statusScheduled: "Запланирована",
      statusUnpublished: "Снята с публикации",
      statusArchived: "В архиве",
      allTypes: "Все типы",
      typeNews: "Новость",
      typeAnalysis: "Аналитика",
      typeOpinion: "Личное мнение",
      typeSponsored: "Партнёрский",
      filterBtn: "Фильтр",
      colTitle: "Заголовок",
      colType: "Тип",
      colCategory: "Категория",
      colAuthor: "Автор",
      colStatus: "Статус",
      colViews: "Просмотры",
      colActions: "Действия",
      loading: "Загрузка...",
      empty: "Статьи не найдены.",
      edit: "Редактировать",
    },
    editor: {
      loading: "Загрузка статьи...",
      statusLabel: "Статус:",
      autosavedAt: "Автосохранение:",
      preview: "Предпросмотр",
      saveDraft: "Сохранить черновик",
      publishNow: "Опубликовать сейчас",
      unpublish: "Снять с публикации",
      archive: "В архив",
      deleteBtn: "Удалить",
      titleLabel: "Заголовок статьи *",
      titlePlaceholder: "Заголовок статьи...",
      excerptLabel: "Краткое описание (Лид) *",
      excerptPlaceholder: "Краткое содержание статьи...",
      bodyLabel: "Основной текст *",
      sourcesTitle: "Источники и ссылки",
      addSource: "Добавить источник",
      sourceNamePlaceholder: "Название источника",
      revisionsTitle: "История правок",
      versionPrefix: "Версия #",
      restoreBtn: "Восстановить",
      classificationTitle: "Публикация и классификация",
      materialTypeLabel: "Тип материала *",
      categoryLabel: "Категория *",
      authorLabel: "Автор *",
      tagsLabel: "Теги (через запятую)",
      flagFeatured: "Главная тема на главной странице",
      flagBreaking: "Показать в ленте срочных новостей",
      flagEditorsPick: "Выбор редакции",
      flagAuthorColumn: "Показать в разделе КОЛОНКА АВТОРА",
      scheduledLabel: "Время отложенной публикации",
      scheduleBtn: "Опубликовать по расписанию",
      coverTitle: "Обложка",
      uploadNewImage: "Загрузить изображение",
      coverUrlPlaceholder: "Или URL изображения",
      coverAltPlaceholder: "Alt-текст (для SEO)",
      coverCaptionPlaceholder: "Подпись под изображением",
      seoTitle: "SEO и метаданные",
      slugPlaceholder: "URL slug (авто)",
      seoTitlePlaceholder: "SEO заголовок",
      seoDescPlaceholder: "Мета-описание",
      ogImagePlaceholder: "URL изображения для соцсетей (OG)",
      canonicalPlaceholder: "Canonical URL (необязательно)",
      changeSummaryPlaceholder: "Комментарий к правке",
      previewModalTitle: "ПРЕДПРОСМОТР СТАТЬИ",
      close: "Закрыть",
      deleteModalTitle: "Подтвердите удаление статьи",
      deleteModalBody: "будет перенесена в архив и удалена. Продолжить?",
      cancel: "Отмена",
      confirmDelete: "Да, удалить",
      savedMsg: "Статья успешно сохранена",
      restoredMsg: "Выбранная версия восстановлена.",
    },
    media: {
      title: "Медиатека",
      subtitle: "Безопасное хранилище файлов с проверкой magic-bytes и SHA-256",
      folderLabel: "Папка",
      altLabel: "Alt-текст (необязательно)",
      altPlaceholder: "Описание изображения",
      uploadBtn: "Загрузить фото / видео",
      searchPlaceholder: "Поиск по имени файла или Alt-тексту...",
      allFolders: "Все папки",
      searchBtn: "Искать",
      folderPrefix: "Папка:",
      edit: "Изменить",
      editModalTitle: "Редактировать описание медиа",
      captionLabel: "Подпись",
      cancel: "Отмена",
      save: "Сохранить",
      confirmDelete: "Подтвердить удаление файла?",
      uploadedMsg: "Файл прошёл проверку и загружен в библиотеку.",
    },
    categories: {
      title: "Управление категориями",
      subtitle: "Основные разделы и иерархия подкатегорий",
      editHeading: "Редактировать категорию",
      newHeading: "Новая категория",
      namePlaceholder: "Название категории",
      slugPlaceholder: "Slug (необязательно)",
      descPlaceholder: "Описание",
      imagePlaceholder: "URL изображения категории",
      rootOption: "Основная категория (без родителя)",
      showInNav: "Показывать в меню",
      sortOrderTitle: "Порядок сортировки",
      updateBtn: "Обновить",
      createBtn: "Создать",
      cancel: "Отмена",
      colName: "Название",
      colSlug: "Slug",
      colParent: "Родитель",
      colArticles: "Статьи",
      colAction: "Действие",
      editBtn: "Изм.",
      confirmDelete: "Удалить эту категорию?",
    },
    authors: {
      title: "Управление авторами",
      subtitle: "Авторы редакции и их профили",
      editHeading: "Редактировать автора",
      newHeading: "Добавить автора",
      namePlaceholder: "Ф.И.О.",
      titlePlaceholder: "Должность / Специализация",
      bioPlaceholder: "Биография...",
      avatarPlaceholder: "URL фото профиля",
      emailPlaceholder: "Email (необязательно)",
      chiefAuthorLabel: "Главный автор (КОЛОНКА АВТОРА)",
      saveBtn: "Сохранить",
      addBtn: "Добавить",
      cancel: "Отмена",
      chiefBadge: "ГЛАВНЫЙ АВТОР",
      articlesCount: "Количество статей:",
      editBtn: "Редактировать",
    },
    comments: {
      title: "Комментарии и обращения",
      subtitle: "Антиспам-контроль, блокировка пользователей и сообщения читателей",
      moderationTitle: "Модерация комментариев",
      all: "Все",
      pending: "Ожидают",
      approved: "Одобренные",
      spam: "Спам",
      rejected: "Отклонённые",
      articleLabel: "Статья:",
      approve: "Одобрить",
      reject: "Отклонить",
      markSpam: "Спам",
      blockUser: "Заблокировать",
      deleteBtn: "Удалить",
      blockedTitle: "Заблокированные пользователи",
      unblock: "Разблокировать",
      contactsTitle: "Сообщения из формы обратной связи",
      readStatus: "Прочитано",
      markRead: "Отметить прочитанным",
    },
    newsletter: {
      title: "Управление рассылкой",
      subtitle: "База подписчиков, экспорт CSV и отправка дайджестов",
      sendTitle: "Отправить рассылку",
      subjectPlaceholder: "Тема письма",
      sendBtn: "Отправить активным подписчикам",
      sentMsg: "Рассылка успешно отправлена / поставлена в очередь.",
      subscribersTitle: "Подписчики",
      exportCsv: "Экспорт CSV",
      colEmail: "Email",
      colName: "Имя",
      colStatus: "Статус",
      colAction: "Действие",
      unsubscribeBtn: "Отписать",
      activateBtn: "Активировать",
      campaignsTitle: "История отправленных рассылок",
      recipientsLabel: "подписчиков",
    },
    settings: {
      title: "Настройки сайта",
      subtitle: "Бренд, срочная лента, подвал, SEO и режим обслуживания",
      loading: "Загрузка настроек...",
      savedMsg: "Настройки сайта успешно сохранены.",
      brandSection: "Бренд и общие сведения",
      siteName: "Название сайта",
      tagline: "Слоган",
      siteDescription: "Описание сайта",
      logoUrl: "URL логотипа",
      faviconUrl: "URL иконки",
      contactSeoSection: "Контакты, SEO и режимы",
      contactEmail: "Контактный email",
      phone: "Телефон",
      address: "Адрес",
      seoDefaultTitle: "SEO-заголовок по умолчанию",
      analyticsId: "Analytics ID (напр.: G-XXXX)",
      commentsEnabled: "Включить комментарии",
      maintenanceMode: "Режим технического обслуживания",
      breakingTickerJson: "Лента срочных новостей (JSON)",
      socialLinksJson: "Ссылки на соцсети (JSON)",
      footerContentJson: "Содержимое подвала (JSON)",
      featuredConfigJson: "Конфигурация главной страницы (JSON)",
      adsenseSection: "Google AdSense и монетизация",
      adsenseSubtitle: "После ввода Publisher ID код в <head>, /ads.txt и рекламные блоки включаются автоматически.",
      adsenseEnabled: "Включить интеграцию Google AdSense",
      adsenseAutoAds: "Автоматические объявления (Auto Ads)",
      adsensePublisherId: "AdSense Publisher ID (напр.: ca-pub-1234567890123456)",
      adsensePublisherPlaceholder: "ca-pub-XXXXXXXXXXXXXXXX",
      adsenseHomeSlot: "Slot ID баннера на главной (необязательно)",
      adsenseInlineSlot: "Slot ID внутри статьи (необязательно)",
      adsenseFooterSlot: "Slot ID внизу статьи (необязательно)",
      adsenseAdsTxtPreview: "Содержимое /ads.txt:",
      saveAll: "Сохранить все настройки",
    },
    users: {
      title: "Пользователи и RBAC",
      subtitle: "Управление правами Суперадмина, Администратора, Редактора и Автора",
      newUserTitle: "Добавить сотрудника",
      createdMsg: "Пользователь успешно создан.",
      fullNamePlaceholder: "Полное имя",
      emailPlaceholder: "Email",
      usernamePlaceholder: "Логин",
      passwordPlaceholder: "Надёжный пароль (минимум 10 символов)",
      createBtn: "Создать аккаунт",
      colUser: "Сотрудник",
      colRole: "Роль",
      colMfa: "MFA",
      colStatus: "Статус",
      colActions: "Действия",
      mfaActive: "Вкл",
      mfaOff: "Выкл",
      statusActive: "Активен",
      statusInactive: "Неактивен",
      unlockBtn: "Разблок.",
      blockBtn: "Заблокировать",
      activateBtn: "Активировать",
      rbacTitle: "Матрица ролей и разрешений (RBAC)",
    },
    security: {
      title: "Безопасность, логин и MFA",
      subtitle: "Настройка имени пользователя, надёжного пароля и двухфакторной защиты",
      credentialsTitle: "Настройка логина и надёжного пароля",
      credentialsDesc: "Задайте новый логин и надёжный пароль (минимум 10 символов, заглавные/строчные буквы и цифры). Пароли хэшируются алгоритмом Argon2id.",
      currentPasswordLabel: "Текущий пароль *",
      newUsernameLabel: "Новый логин (необязательно)",
      newUsernamePlaceholder: "Напр.: turan.admin",
      newPasswordLabel: "Новый надёжный пароль (необязательно)",
      newPasswordPlaceholder: "Минимум 10 символов (A-z, 0-9)",
      updateCredentialsBtn: "Обновить логин и пароль",
      credentialsSaved: "Данные для входа успешно обновлены.",
      mfaTitle: "Двухфакторная аутентификация (MFA / TOTP)",
      mfaActive: "ВКЛ",
      mfaOff: "ВЫКЛ",
      mfaDesc: "Защитите аккаунт с помощью Google Authenticator, Microsoft Authenticator или 1Password.",
      mfaStartBtn: "Начать настройку MFA",
      mfaStep1: "1. Отсканируйте QR-код в приложении Authenticator",
      mfaManual: "Или введите вручную:",
      mfaRecoveryTitle: "Сохраните резервные коды в надёжном месте:",
      mfaCodePlaceholder: "Введите 6-значный код",
      mfaConfirmBtn: "Подтвердить",
      mfaEnabledMsg: "Двухфакторная аутентификация (TOTP MFA) успешно включена.",
      mfaDisableLabel: "Отключить MFA (требуется пароль):",
      mfaCurrentPassPlaceholder: "Ваш текущий пароль",
      mfaDisableBtn: "Отключить",
      mfaDisabledMsg: "MFA отключена.",
    },
    audit: {
      title: "Журнал аудита безопасности",
      subtitle: "Действия администраторов, попытки входа и изменения в системе",
      allResources: "Все ресурсы",
      auth: "Аутентификация",
      article: "Статьи",
      media: "Медиа",
      settings: "Настройки",
      user: "Пользователи",
      colTime: "Время",
      colAction: "Действие",
      colUser: "Пользователь",
      colIp: "IP-адрес",
      colDetails: "Подробности",
      systemAnon: "Система / Аноним",
    },
    analytics: {
      title: "Система аналитики и отслеживания посетителей",
      subtitle: "Мониторинг в реальном времени, геолокация, устройства, статьи и соответствие KVKK",
      unauthorized: "Доступ к этому разделу разрешён только главному администратору (Super Admin).",
      liveSectionTitle: "Активные посетители в реальном времени (последние 3 минуты)",
      liveActiveBadge: "ОНЛАЙН",
      livePausedBadge: "ПАУЗА",
      toggleLivePause: "Живой поток",
      refreshNow: "Обновить",
      noLiveVisitors: "Сейчас нет активных посетителей.",
      preset24h: "24 часа",
      preset7d: "7 дней",
      preset30d: "30 дней",
      fromDate: "С даты",
      toDate: "По дату",
      searchPlaceholder: "Поиск IP, страна, город, страница, браузер...",
      allDevices: "Все устройства",
      desktop: "Компьютер",
      mobile: "Телефон",
      tablet: "Планшет",
      unknown: "Недоступно",
      allCountries: "Все страны",
      unknownCountry: "Локация недоступна",
      allVisitorTypes: "Все посетители",
      newVisitorsOnly: "Новые посетители",
      returningOnly: "Повторные визиты",
      liveOnlyFilter: "Только активные сейчас",
      maskIpLabel: "Маска IP (KVKK)",
      kpiActiveNow: "Сейчас на сайте",
      kpiTotalVisits: "Всего визитов",
      kpiUniqueVisitors: "Уникальные посетители",
      kpiReturning: "Повторные визиты",
      kpiPageviews: "Просмотры страниц/статей",
      kpiAvgDuration: "Ср. время на сайте",
      chartTrafficTitle: "График визитов и просмотров страниц",
      chartDevicesTitle: "Распределение по устройствам",
      chartTopPagesTitle: "Популярные страницы и статьи",
      chartGeoTitle: "Страны и города",
      chartTechTitle: "Браузеры и операционные системы",
      visitsLabel: "Визиты",
      pageviewsLabel: "Просмотры",
      browsersTitle: "Браузеры",
      osTitle: "Операционные системы",
      citiesTitle: "Города",
      countriesTitle: "Страны",
      tableTitle: "Журнал посетителей",
      colDateTime: "Дата и время",
      colIp: "IP-адрес",
      colLocation: "Страна / Регион / Город",
      colPagesViewed: "Просмотренные страницы и статьи",
      colDuration: "Время на сайте",
      colDeviceTech: "Устройство / Браузер / ОС",
      colVisitsFreq: "Визиты",
      unavailable: "Недоступно",
      anonymizedBadge: "Анонимизирован",
      newBadge: "Новый",
      returningBadge: "Повторный",
      liveDot: "Онлайн",
      viewJourney: "Маршрут",
      hideJourney: "Скрыть",
      kvkkTitle: "Управление приватностью и KVKK",
      kvkkDesc: "Учитываются DNT и отказ от отслеживания; отсутствующие IP и локация никогда не угадываются.",
      kvkkAnonymize30: "Анонимизировать IP старше 30 дней",
      kvkkAnonymizeAll: "Анонимизировать все IP",
      kvkkPurge90: "Удалить записи старше 90 дней",
      kvkkConfirmAnonymize: "IP-адреса за выбранный период будут необратимо обезличены. Продолжить?",
      kvkkConfirmPurge: "Записи старше 90 дней будут удалены. Продолжить?",
      kvkkDone: "Операция KVKK выполнена. Затронуто записей:",
      noData: "По выбранным фильтрам данные не найдены.",
    },
  },
  en: {
    shell: {
      loading: "Loading secure CMS...",
      portalBadge: "CMS ADMIN PORTAL",
      openMenuAria: "Open admin menu",
      switchThemeAria: "Switch color theme",
      viewSite: "View Live Site",
      logout: "Sign Out",
      light: "Light",
      dark: "Dark",
      nav: {
        dashboard: "Dashboard",
        articles: "Articles",
        media: "Media Library",
        categories: "Categories",
        authors: "Authors",
        comments: "Comments & Inbox",
        newsletter: "Newsletter",
        settings: "Site Settings",
        users: "Users (RBAC)",
        security: "Security & Password",
        audit: "Audit Logs",
        analytics: "Visitor Analytics",
      },
    },
    login: {
      eyebrow: "RESTRICTED EDITORIAL & CMS ACCESS PORTAL",
      title: "Admin Portal Sign In",
      subtitle: "Exclusive access for the sole authorized administrator",
      securityNote: "Argon2id password hashing, server-side RBAC, and session rotation active",
      identifierLabel: "Login",
      identifierPlaceholder: "Enter login username",
      passwordLabel: "Password",
      passwordPlaceholder: "••••••••••••",
      showPassword: "Show",
      hidePassword: "Hide",
      submit: "Secure Sign In",
      submitting: "Verifying...",
      forgotPassword: "Forgot password?",
      backToSite: "Public Site →",
      backToLogin: "← Back to Sign In",
      resetTitle: "Password Recovery",
      resetDesc: "Enter your administrator email address. A recovery link will be dispatched to the secure outbox.",
      resetEmailPlaceholder: "admin@example.com",
      resetSubmit: "Send Reset Link",
      resetSending: "Sending...",
      mfaTitle: "Two-Factor Authentication (MFA)",
      mfaDesc: "Enter the 6-digit code from your authenticator app or a recovery code.",
      mfaSubmit: "Verify & Sign In",
      mfaVerifying: "Verifying...",
      errGeneric: "Invalid username or password.",
      errServer: "Server communication error.",
      errMfa: "MFA verification failed.",
      errNetwork: "Network error.",
    },
    resetPassword: {
      title: "Set New Password",
      success: "Your password has been updated successfully.",
      goToLogin: "Go to Sign In",
      placeholder: "New strong password (min 10 characters)",
      submit: "Save Password",
      loading: "Loading...",
      errGeneric: "An error occurred.",
    },
    dashboard: {
      title: "Dashboard",
      subtitle: "TURAN MEDYA editorial metrics, content pipeline, and security posture",
      newArticle: "New Article",
      loading: "Loading analytics...",
      close: "Close",
      kpiTotal: "Total Articles",
      kpiPublished: "Published",
      kpiDraft: "Drafts",
      kpiScheduled: "Scheduled",
      kpiViews: "Total Views",
      kpiSubscribers: "Active Subscribers",
      byCategory: "Publications by Category",
      checkScheduled: "Check Scheduled Releases",
      unitCount: "items",
      byType: "Content Type Distribution",
      typeNews: "Independent News",
      typeAnalysis: "Editorial Analysis",
      typeOpinion: "Opinion Columns",
      typeSponsored: "Sponsored Content",
      unreadContacts: "Unread contact messages:",
      topArticles: "Most Read Articles",
      recentComments: "Recent Comments",
      all: "View All",
      recentAudits: "Recent Activity",
      journal: "Audit Log",
      systemUser: "System",
    },
    articles: {
      title: "Manage Articles",
      subtitle: "News, analyses, opinion essays, and scheduled releases",
      newArticle: "New Article",
      newTitle: "Create Article",
      newSubtitle: "Rich Text Editor, SEO, and publishing controls",
      editTitle: "Edit Article",
      editSubtitle: "Revision history, SEO, and publishing controls",
      searchPlaceholder: "Search by title...",
      allStatuses: "All statuses",
      statusPublished: "Published",
      statusDraft: "Draft",
      statusScheduled: "Scheduled",
      statusUnpublished: "Unpublished",
      statusArchived: "Archived",
      allTypes: "All types",
      typeNews: "News",
      typeAnalysis: "Analysis",
      typeOpinion: "Opinion",
      typeSponsored: "Sponsored",
      filterBtn: "Filter",
      colTitle: "Title",
      colType: "Type",
      colCategory: "Category",
      colAuthor: "Author",
      colStatus: "Status",
      colViews: "Views",
      colActions: "Actions",
      loading: "Loading...",
      empty: "No articles found.",
      edit: "Edit",
    },
    editor: {
      loading: "Loading article...",
      statusLabel: "Status:",
      autosavedAt: "Autosaved:",
      preview: "Preview",
      saveDraft: "Save Draft",
      publishNow: "Publish Now",
      unpublish: "Unpublish",
      archive: "Archive",
      deleteBtn: "Delete",
      titleLabel: "Article Title *",
      titlePlaceholder: "Article headline...",
      excerptLabel: "Summary (Lead) *",
      excerptPlaceholder: "Brief summary of the article...",
      bodyLabel: "Body Content *",
      sourcesTitle: "Sources & References",
      addSource: "Add Source",
      sourceNamePlaceholder: "Source label",
      revisionsTitle: "Revision History",
      versionPrefix: "Revision #",
      restoreBtn: "Restore",
      classificationTitle: "Publishing & Classification",
      materialTypeLabel: "Content Type *",
      categoryLabel: "Category *",
      authorLabel: "Author *",
      tagsLabel: "Tags (comma-separated)",
      flagFeatured: "Homepage Featured Story",
      flagBreaking: "Include in Breaking Ticker",
      flagEditorsPick: "Editor's Pick",
      flagAuthorColumn: "Display in AUTHOR'S COLUMN",
      scheduledLabel: "Scheduled Publish Time",
      scheduleBtn: "Schedule Publication",
      coverTitle: "Cover Image",
      uploadNewImage: "Upload New Image",
      coverUrlPlaceholder: "Or paste image URL",
      coverAltPlaceholder: "Image Alt Text (SEO)",
      coverCaptionPlaceholder: "Image Caption",
      seoTitle: "SEO & Metadata",
      slugPlaceholder: "URL slug (auto)",
      seoTitlePlaceholder: "SEO Title",
      seoDescPlaceholder: "Meta Description",
      ogImagePlaceholder: "Social Share (OG) Image URL",
      canonicalPlaceholder: "Canonical URL (optional)",
      changeSummaryPlaceholder: "Change note (for revision log)",
      previewModalTitle: "ARTICLE PREVIEW",
      close: "Close",
      deleteModalTitle: "Confirm Article Deletion",
      deleteModalBody: "will be archived and deleted. Do you want to continue?",
      cancel: "Cancel",
      confirmDelete: "Yes, Delete",
      savedMsg: "Article saved successfully",
      restoredMsg: "Selected revision restored.",
    },
    media: {
      title: "Media Library",
      subtitle: "Secure file vault with magic-byte validation and SHA-256 deduplication",
      folderLabel: "Folder",
      altLabel: "Alt Text (optional)",
      altPlaceholder: "Image description",
      uploadBtn: "Upload Image / Video",
      searchPlaceholder: "Search by filename or Alt Text...",
      allFolders: "All folders",
      searchBtn: "Search",
      folderPrefix: "Folder:",
      edit: "Edit",
      editModalTitle: "Edit Media Metadata",
      captionLabel: "Caption",
      cancel: "Cancel",
      save: "Save",
      confirmDelete: "Confirm deleting this file?",
      uploadedMsg: "File passed security checks and was uploaded.",
    },
    categories: {
      title: "Manage Categories",
      subtitle: "Primary sections and subcategory hierarchy",
      editHeading: "Edit Category",
      newHeading: "New Category",
      namePlaceholder: "Category name",
      slugPlaceholder: "Slug (optional)",
      descPlaceholder: "Description",
      imagePlaceholder: "Category image URL",
      rootOption: "Top-level Category (No parent)",
      showInNav: "Show in navigation",
      sortOrderTitle: "Sort order",
      updateBtn: "Update",
      createBtn: "Create",
      cancel: "Cancel",
      colName: "Name",
      colSlug: "Slug",
      colParent: "Parent",
      colArticles: "Articles",
      colAction: "Action",
      editBtn: "Edit",
      confirmDelete: "Confirm deleting this category?",
    },
    authors: {
      title: "Manage Authors",
      subtitle: "Editorial authors and profile metadata",
      editHeading: "Edit Author",
      newHeading: "Add New Author",
      namePlaceholder: "Full Name",
      titlePlaceholder: "Role / Title",
      bioPlaceholder: "Biography...",
      avatarPlaceholder: "Avatar Image URL",
      emailPlaceholder: "Email (optional)",
      chiefAuthorLabel: "Chief Author (AUTHOR'S COLUMN)",
      saveBtn: "Save",
      addBtn: "Add",
      cancel: "Cancel",
      chiefBadge: "CHIEF AUTHOR",
      articlesCount: "Articles:",
      editBtn: "Edit",
    },
    comments: {
      title: "Comments & Messages",
      subtitle: "Spam moderation, user blocking, and reader inquiries",
      moderationTitle: "Comment Moderation",
      all: "All",
      pending: "Pending",
      approved: "Approved",
      spam: "Spam",
      rejected: "Rejected",
      articleLabel: "Article:",
      approve: "Approve",
      reject: "Reject",
      markSpam: "Spam",
      blockUser: "Block User",
      deleteBtn: "Delete",
      blockedTitle: "Blocked Users",
      unblock: "Unblock",
      contactsTitle: "Contact Form Inquiries",
      readStatus: "Read",
      markRead: "Mark as Read",
    },
    newsletter: {
      title: "Newsletter Management",
      subtitle: "Subscriber base, CSV export, and campaign dispatch",
      sendTitle: "Send Campaign",
      subjectPlaceholder: "Newsletter subject",
      sendBtn: "Send to Active Subscribers",
      sentMsg: "Campaign dispatched / queued successfully.",
      subscribersTitle: "Subscribers",
      exportCsv: "Export CSV",
      colEmail: "Email",
      colName: "Name",
      colStatus: "Status",
      colAction: "Action",
      unsubscribeBtn: "Unsubscribe",
      activateBtn: "Activate",
      campaignsTitle: "Sent Campaigns History",
      recipientsLabel: "subscribers",
    },
    settings: {
      title: "Site Settings",
      subtitle: "Branding, breaking ticker, footer, SEO, and maintenance controls",
      loading: "Loading settings...",
      savedMsg: "Site settings saved successfully.",
      brandSection: "Brand & General Info",
      siteName: "Site Name",
      tagline: "Tagline",
      siteDescription: "Site Description",
      logoUrl: "Logo URL",
      faviconUrl: "Favicon URL",
      contactSeoSection: "Contact, SEO & Modes",
      contactEmail: "Contact Email",
      phone: "Phone",
      address: "Address",
      seoDefaultTitle: "Default SEO Title",
      analyticsId: "Analytics ID (e.g. G-XXXX)",
      commentsEnabled: "Enable comments",
      maintenanceMode: "Maintenance Mode",
      breakingTickerJson: "Breaking News Ticker (JSON)",
      socialLinksJson: "Social Links (JSON)",
      footerContentJson: "Footer Content (JSON)",
      featuredConfigJson: "Homepage Config (JSON)",
      adsenseSection: "Google AdSense & Monetization",
      adsenseSubtitle: "Once Publisher ID is set, <head> verification script, /ads.txt, and ad slots activate automatically.",
      adsenseEnabled: "Enable Google AdSense integration",
      adsenseAutoAds: "Auto Ads",
      adsensePublisherId: "AdSense Publisher ID (e.g. ca-pub-1234567890123456)",
      adsensePublisherPlaceholder: "ca-pub-XXXXXXXXXXXXXXXX",
      adsenseHomeSlot: "Homepage Banner Slot ID (optional)",
      adsenseInlineSlot: "Article Inline Slot ID (optional)",
      adsenseFooterSlot: "Article Footer Slot ID (optional)",
      adsenseAdsTxtPreview: "/ads.txt output:",
      saveAll: "Save All Settings",
    },
    users: {
      title: "Users & RBAC",
      subtitle: "Manage Super Admin, Administrator, Editor, and Author permissions",
      newUserTitle: "Add Staff Account",
      createdMsg: "User account created successfully.",
      fullNamePlaceholder: "Full Name",
      emailPlaceholder: "Email",
      usernamePlaceholder: "Username",
      passwordPlaceholder: "Strong password (min 10 chars)",
      createBtn: "Create Account",
      colUser: "Staff Member",
      colRole: "Role",
      colMfa: "MFA",
      colStatus: "Status",
      colActions: "Actions",
      mfaActive: "Active",
      mfaOff: "Off",
      statusActive: "Active",
      statusInactive: "Inactive",
      unlockBtn: "Unlock",
      blockBtn: "Disable",
      activateBtn: "Enable",
      rbacTitle: "Role & Permission Matrix (RBAC)",
    },
    security: {
      title: "Security, Login & MFA",
      subtitle: "Configure your username, strong password, and two-factor authentication",
      credentialsTitle: "Username & Strong Password Settings",
      credentialsDesc: "Set a new admin username and a strong password (minimum 10 characters with uppercase, lowercase, and numbers). Passwords are hashed using Argon2id.",
      currentPasswordLabel: "Current Password *",
      newUsernameLabel: "New Username (optional)",
      newUsernamePlaceholder: "e.g. turan.admin",
      newPasswordLabel: "New Strong Password (optional)",
      newPasswordPlaceholder: "Min 10 characters (A-z, 0-9)",
      updateCredentialsBtn: "Update Credentials",
      credentialsSaved: "Login credentials updated successfully.",
      mfaTitle: "Two-Factor Authentication (MFA / TOTP)",
      mfaActive: "ACTIVE",
      mfaOff: "OFF",
      mfaDesc: "Protect your account using Google Authenticator, Microsoft Authenticator, or 1Password.",
      mfaStartBtn: "Start MFA Setup",
      mfaStep1: "1. Scan the QR code with your Authenticator app",
      mfaManual: "Or enter manually:",
      mfaRecoveryTitle: "Store these recovery codes in a safe place:",
      mfaCodePlaceholder: "Enter 6-digit code",
      mfaConfirmBtn: "Confirm",
      mfaEnabledMsg: "Two-factor authentication (TOTP MFA) enabled successfully.",
      mfaDisableLabel: "Disable MFA (password required):",
      mfaCurrentPassPlaceholder: "Current password",
      mfaDisableBtn: "Disable",
      mfaDisabledMsg: "MFA disabled.",
    },
    audit: {
      title: "Security Audit Log",
      subtitle: "Administrator actions, authentication attempts, and system events",
      allResources: "All resources",
      auth: "Authentication",
      article: "Articles",
      media: "Media",
      settings: "Settings",
      user: "Users",
      colTime: "Time",
      colAction: "Action",
      colUser: "User",
      colIp: "IP Address",
      colDetails: "Details",
      systemAnon: "System / Anonymous",
    },
    analytics: {
      title: "Visitor Analytics & Tracking System",
      subtitle: "Real-time live visitors, geolocation, device breakdown, pages viewed, and KVKK compliance",
      unauthorized: "Only the authorized Super Admin account can access this section.",
      liveSectionTitle: "Real-Time Active Visitors (Last 3 Minutes)",
      liveActiveBadge: "LIVE",
      livePausedBadge: "PAUSED",
      toggleLivePause: "Live Stream",
      refreshNow: "Refresh",
      noLiveVisitors: "No active visitors at this moment.",
      preset24h: "Last 24h",
      preset7d: "Last 7 Days",
      preset30d: "Last 30 Days",
      fromDate: "From",
      toDate: "To",
      searchPlaceholder: "Search IP, country, city, page, article, browser...",
      allDevices: "All Devices",
      desktop: "Desktop",
      mobile: "Mobile",
      tablet: "Tablet",
      unknown: "Unavailable",
      allCountries: "All Countries",
      unknownCountry: "Location Unavailable",
      allVisitorTypes: "All Visitors",
      newVisitorsOnly: "New Visitors",
      returningOnly: "Returning Visitors",
      liveOnlyFilter: "Active Now Only",
      maskIpLabel: "KVKK IP Mask",
      kpiActiveNow: "Active Now",
      kpiTotalVisits: "Total Visits",
      kpiUniqueVisitors: "Unique Visitors",
      kpiReturning: "Returning Visits",
      kpiPageviews: "Page / Article Views",
      kpiAvgDuration: "Avg. Time on Site",
      chartTrafficTitle: "Visits & Pageviews Timeline",
      chartDevicesTitle: "Device Breakdown",
      chartTopPagesTitle: "Top Pages & Articles",
      chartGeoTitle: "Countries & Cities",
      chartTechTitle: "Browsers & Operating Systems",
      visitsLabel: "Visits",
      pageviewsLabel: "Views",
      browsersTitle: "Browsers",
      osTitle: "Operating Systems",
      citiesTitle: "Cities",
      countriesTitle: "Countries",
      tableTitle: "Visitor Logs",
      colDateTime: "Date & Time",
      colIp: "IP Address",
      colLocation: "Country / Region / City",
      colPagesViewed: "Viewed Pages & Articles",
      colDuration: "Time Spent",
      colDeviceTech: "Device / Browser / OS",
      colVisitsFreq: "Visits",
      unavailable: "Unavailable",
      anonymizedBadge: "Anonymized",
      newBadge: "New",
      returningBadge: "Returning",
      liveDot: "Live",
      viewJourney: "View Pages",
      hideJourney: "Hide",
      kvkkTitle: "KVKK & Privacy Controls",
      kvkkDesc: "Respects DNT/opt-out signals; missing IPs or locations are never guessed. Anonymize or purge historical records anytime.",
      kvkkAnonymize30: "Anonymize IPs 30d+",
      kvkkAnonymizeAll: "Anonymize All IPs",
      kvkkPurge90: "Purge Records 90d+",
      kvkkConfirmAnonymize: "IP addresses in the selected range will be permanently anonymized. Continue?",
      kvkkConfirmPurge: "Visitor logs older than 90 days will be permanently deleted. Continue?",
      kvkkDone: "KVKK action completed. Affected records:",
      noData: "No visitor records match the selected filters.",
    },
  },
};

export function getAdminDict(lang: Lang): AdminDictionary {
  return ADMIN_DICTIONARIES[lang] ?? ADMIN_DICTIONARIES.uz;
}
