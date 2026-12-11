import React from "react";
import { getSiteConfiguration } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { IntroSplash } from "./IntroSplash";
import { LiveContentSync } from "./LiveContentSync";
import { VisitorTracker } from "./VisitorTracker";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [{ settings, navCategories }, lang] = await Promise.all([
    getSiteConfiguration(),
    getServerLang(),
  ]);
  const t = getDict(lang);

  let footerMeta = {
    editorialNote:
      "TURAN MEDYA — mustaqil tahririy siyosatga ega xalqaro raqamli nashr. Faktlarga asoslangan jurnalistika va mualliflik fikrlari aniq ajratiladi.",
  };
  try {
    footerMeta = { ...footerMeta, ...JSON.parse(settings.footerContentJson || "{}") };
  } catch {
    // fallback
  }

  if (settings.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#101C2C] text-[#F5F2EA] flex items-center justify-center p-6">
        <div className="max-w-lg text-center border border-[#C5A15B]/50 bg-[#171B22] p-10 space-y-5">
          <img src="/brand/turan-logo-light.svg" alt={settings.siteName} className="h-12 mx-auto" />
          <p className="text-xs uppercase tracking-[0.25em] text-[#C5A15B]">{t.maintenance.eyebrow}</p>
          <h1 className="font-serif text-3xl font-bold">{t.maintenance.title}</h1>
          <p className="text-sm text-[#D4D0C5] leading-relaxed">{t.maintenance.description}</p>
          <p className="text-xs text-[#9299A3]">
            {t.maintenance.contactLabel} {settings.contactEmail}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <LiveContentSync />
      <VisitorTracker />
      <IntroSplash />
      <SiteHeader
        siteName={settings.siteName}
        siteTagline={settings.siteTagline}
        categories={navCategories}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        siteName={settings.siteName}
        siteDescription={settings.siteDescription}
        categories={navCategories}
        footerNote={footerMeta.editorialNote}
      />
    </div>
  );
}
