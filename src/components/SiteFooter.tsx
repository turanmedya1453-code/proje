"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { translateCategoryName } from "@/lib/i18n";

export function SiteFooter({
  siteName,
  siteDescription,
  categories,
  footerNote,
}: {
  siteName: string;
  siteDescription: string;
  categories: { id: string; name: string; slug: string }[];
  footerNote: string;
}) {
  const { lang, t } = useLanguage();

  const descriptionDisplay = lang === "uz" && siteDescription ? siteDescription : t.footer.defaultDescription;

  return (
    <footer className="bg-[#101C2C] text-[#F5F2EA] border-t-2 border-[#C5A15B] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <img src="/brand/turan-logo-light.svg" alt={siteName} className="h-10 w-auto" />
          <p className="text-sm text-[#D4D0C5] leading-relaxed">{descriptionDisplay}</p>
          {lang === "uz" && footerNote && (
            <p className="text-xs text-[#9299A3] leading-relaxed border-l-2 border-[#C5A15B] pl-3">
              {footerNote}
            </p>
          )}
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#C5A15B] font-semibold mb-4">
            {t.footer.sectionsTitle}
          </h3>
          <ul className="space-y-2 text-sm text-[#D4D0C5]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={c.slug === "mualliflik-maqolalari" ? "/muallif-qalamidan" : `/kategoriya/${c.slug}`}
                  className="hover:text-[#C5A15B] transition-colors"
                >
                  {translateCategoryName(c.slug, c.name, lang)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/oyunlar" className="text-[#D8BA7D] font-semibold hover:underline">
                {t.header.games} — 1453
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#C5A15B] font-semibold mb-4">
            {t.footer.transparencyTitle}
          </h3>
          <ul className="space-y-2 text-sm text-[#D4D0C5]">
            <li><Link href="/biz-haqimizda" className="hover:text-[#C5A15B]">{t.footer.aboutLink}</Link></li>
            <li><Link href="/tahririyat-tamoyillari" className="hover:text-[#C5A15B]">{t.footer.editorialPrinciples}</Link></li>
            <li><Link href="/xatolarni-tuzatish-siyosati" className="hover:text-[#C5A15B]">{t.footer.correctionsPolicy}</Link></li>
            <li><Link href="/maxfiylik-siyosati" className="hover:text-[#C5A15B]">{t.footer.privacyPolicy}</Link></li>
            <li><Link href="/cookie-siyosati" className="hover:text-[#C5A15B]">{t.footer.cookiePolicy}</Link></li>
            <li><Link href="/foydalanish-shartlari" className="hover:text-[#C5A15B]">{t.footer.termsOfUse}</Link></li>
            <li><Link href="/javobgarlikdan-voz-kechish" className="hover:text-[#C5A15B]">{t.footer.disclaimer}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#C5A15B] font-semibold mb-4">
            {t.footer.materialTypesTitle}
          </h3>
          <p className="text-xs text-[#D4D0C5] leading-relaxed border-l-2 border-[#C5A15B] pl-3">
            {t.footer.materialTypesNotice}
          </p>
          <div className="mt-5 pt-4 border-t border-[#243A57] flex items-center gap-4 text-xs">
            <Link href="/qidiruv" className="text-[#C5A15B] hover:underline">{t.footer.archiveSearch}</Link>
            <Link href="/aloqa" className="text-[#9299A3] hover:text-white">{t.footer.contactPage}</Link>
          </div>
        </div>
      </div>

      <div className="bg-[#0A121D] border-t border-[#243A57]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3 text-xs text-[#9299A3]">
          <span>{t.footer.copyrightLine}</span>
        </div>
      </div>
    </footer>
  );
}
