import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Biz haqimizda",
  description: "TURAN MEDYA missiyasi, mustaqil tahririy siyosati va xalqaro tahliliy yo‘nalishlari.",
};

export default async function AboutPage() {
  const lang = await getServerLang();
  const t = getDict(lang);

  return (
    <PublicShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <header className="border-b-2 border-[#C5A15B] pb-6 space-y-3">
          <span className="text-xs uppercase tracking-[0.22em] text-[#C5A15B] font-semibold">
            {t.about.eyebrow}
          </span>
          <h1 className="font-serif text-4xl font-bold">{t.about.title}</h1>
        </header>

        <div className="editorial-prose">
          <p>
            <strong>{t.about.introLead}</strong> {t.about.introBody}
          </p>
          <h2>{t.about.missionTitle}</h2>
          <p>{t.about.missionBody}</p>
          <h2>{t.about.transparencyTitle}</h2>
          <p>{t.about.transparencyIntro}</p>
          <ul>
            <li>
              <strong>{t.about.itemNewsTitle}</strong> {t.about.itemNewsDesc}
            </li>
            <li>
              <strong>{t.about.itemAnalysisTitle}</strong> {t.about.itemAnalysisDesc}
            </li>
            <li>
              <strong>{t.about.itemOpinionTitle}</strong> {t.about.itemOpinionDesc}
            </li>
            <li>
              <strong>{t.about.itemSponsoredTitle}</strong> {t.about.itemSponsoredDesc}
            </li>
          </ul>
          <p>
            {t.about.morePrefix}
            <Link href="/tahririyat-tamoyillari">{t.about.principlesLink}</Link>
            {t.about.andWord}
            <Link href="/muallif-qalamidan">{t.about.columnsLink}</Link>
            {t.about.moreSuffix}
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
