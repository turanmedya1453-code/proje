# TURAN MEDYA — Admin Panel Sozlash va Foydalanish Yo‘riqnomasi

## 1. Admin Panelga Kirish

- Manzil: `/admin/login`
- Boshlang‘ich Super Admin hisobi (`prisma/seed.ts` orqali yaratilgan):
  - **Email:** `admin@turanmedya.uz`
  - **Parol:** `ChangeMe!Turan2026#Strong`
- Sinov uchun qo‘shimcha rollar ham yaratilgan:
  - **Muharrir:** `muharrir@turanmedya.uz` / `Editor!Turan2026#Pass`
  - **Muallif:** `muallif@turanmedya.uz` / `Author!Turan2026#Pass`

> **Muhim:** Production tizimda birinchi kirishdan so‘ng barcha standart parollarni darhol almashtiring va MFA ni yoqing.

---

## 2. Ikki Bosqichli Tasdiqlash (MFA) ni Yoqish

1. `/admin/security` bo‘limiga o‘ting.
2. **“MFA ni sozlashni boshlash”** tugmasini bosing.
3. QR kodni Google Authenticator / Microsoft Authenticator ilovasi bilan skanerlang.
4. Ekranda ko‘rsatilgan 6 ta zaxira (recovery) kodni xavfsiz joyda saqlang.
5. Ilovadagi 6 xonali kodni kiritib tasdiqlang. Keyingi barcha kirishlarda TOTP kodi talab qilinadi.

---

## 3. Foydalanuvchi Rollari va Ruxsatlar (RBAC)

| Rol | Imkoniyatlari |
| :--- | :--- |
| **Super Admin** | Barcha modullar, foydalanuvchilar yaratish/bloklash, rollarni o‘zgartirish, audit jurnali va tizim sozlamalari. |
| **Administrator** | Maqolalar, media, kategoriyalar, mualliflar, izohlar, newsletter va sayt sozlamalari (foydalanuvchi/rol boshqaruvidan tashqari). |
| **Muharrir** | Barcha maqolalarni tahrirlash, nashr qilish, rejalashtirish, kategoriyalar, mualliflar, izohlar va newsletter. |
| **Muallif** | Faqat o‘z maqolalarini yaratish/tahrirlash (qoralama) va media yuklash. Mustaqil ravishda nashr qila olmaydi. |

---

## 4. Maqola Yaratish va Nashr Qilish

1. **Maqolalar → Yangi maqola** sahifasiga kiring.
2. **Material turi** ni aniq tanlang:
   - *Mustaqil jurnalistik yangilik* (`NEWS`)
   - *Tahririy tahlil* (`ANALYSIS`)
   - *Shaxsiy fikr — MUALLIF QALAMIDAN* (`OPINION`)
   - *Homiylik materiali* (`SPONSORED`)
3. **Rich Text Editor** yordamida H1–H6 sarlavhalar, jadvallar, iqtiboslar, rasmlar, YouTube videolar va ichki maqola havolalarini qo‘shing.
4. **Nashr variantlari:** *Qoralama saqlash*, *Darhol nashr qilish*, *Belgilangan vaqtda nashr qilish*, *Nashrdan olish* yoki *Arxivlash*.
5. Har bir o‘zgarish **Tahrirlar tarixi** (`article_revisions`) da saqlanadi va bir klik bilan oldingi versiyaga tiklanishi mumkin.

---

## 5. Media Kutubxonasi, Izohlar, Newsletter va Sozlamalar

- **Media kutubxonasi (`/admin/media`):** Rasmlar/videolarni papkalarga ajrating, Alt Text qo‘shing; tizim avtomatik ravishda magic-byte va SHA-256 dublikat tekshiruvini bajaradi.
- **Izohlar (`/admin/comments`):** Izohlarni tasdiqlang, spam sifatida belgilang yoki haqoratli foydalanuvchilarni bloklang.
- **Newsletter (`/admin/newsletter`):** Obunachilar ro‘yxatini CSV formatida eksport qiling yoki faol obunachilarga xabarnoma jo‘nating.
- **Sayt sozlamalari (`/admin/settings`):** Logotip, tezkor yangiliklar lentasi, aloqa ma’lumotlari, footer, izohlarni yoqish/o‘chirish va *Maintenance Mode* ni boshqaring.
