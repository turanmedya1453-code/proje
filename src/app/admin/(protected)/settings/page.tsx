"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { notifyContentUpdated } from "@/lib/content-sync";
import { buildAdsTxtContent, type AdSenseConfig } from "@/lib/adsense";

interface SiteSettingsState {
  siteName: string;
  siteTagline: string;
  siteDescription: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialLinksJson: string;
  breakingTickerJson: string;
  featuredConfigJson: string;
  footerContentJson: string;
  seoDefaultTitle: string;
  seoDefaultDesc: string;
  analyticsId: string;
  commentsEnabled: boolean;
  maintenanceMode: boolean;
}

function SettingsContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).settings;
  const [form, setForm] = useState<SiteSettingsState | null>(null);
  const [adsense, setAdsense] = useState<AdSenseConfig>({
    enabled: false,
    publisherId: "",
    autoAdsEnabled: true,
    homeBannerSlot: "",
    articleInlineSlot: "",
    articleFooterSlot: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/settings").then(async (res) => {
      if (res.ok) {
        const d = await res.json();
        setForm(d.settings);
        if (d.adsense) setAdsense(d.adsense);
      }
    });
  }, []);

  if (!form) return <div className="py-10 text-sm">{t.loading}</div>;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await adminFetch("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify({ ...form, adsense }),
    });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || "Error");
      return;
    }
    setForm(d.settings);
    if (d.adsense) setAdsense(d.adsense);
    notifyContentUpdated();
    setMsg(t.savedMsg);
  };

  const inpCls = "w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]";
  const boxCls = "bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {err && <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-xs">{err}</div>}
      {msg && <div className="p-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-300 text-xs">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${boxCls} space-y-4`}>
          <h2 className="font-serif text-lg font-bold">{t.brandSection}</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.siteName}</label>
            <input type="text" value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} className={inpCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.tagline}</label>
            <input type="text" value={form.siteTagline} onChange={(e) => setForm({ ...form, siteTagline: e.target.value })} className={inpCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.siteDescription}</label>
            <textarea rows={3} value={form.siteDescription} onChange={(e) => setForm({ ...form, siteDescription: e.target.value })} className={inpCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.logoUrl}</label>
              <input type="text" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className={inpCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.faviconUrl}</label>
              <input type="text" value={form.faviconUrl} onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })} className={inpCls} />
            </div>
          </div>
        </div>

        <div className={`${boxCls} space-y-4`}>
          <h2 className="font-serif text-lg font-bold">{t.contactSeoSection}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.contactEmail}</label>
              <input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className={inpCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.phone}</label>
              <input type="text" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className={inpCls} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.address}</label>
            <input type="text" value={form.contactAddress} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} className={inpCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.seoDefaultTitle}</label>
            <input type="text" value={form.seoDefaultTitle} onChange={(e) => setForm({ ...form, seoDefaultTitle: e.target.value })} className={inpCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.analyticsId}</label>
            <input type="text" value={form.analyticsId} onChange={(e) => setForm({ ...form, analyticsId: e.target.value })} className={inpCls} />
          </div>
          <div className="flex flex-wrap gap-6 pt-2 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.commentsEnabled} onChange={(e) => setForm({ ...form, commentsEnabled: e.target.checked })} />
              <span>{t.commentsEnabled}</span>
            </label>
            <label className="flex items-center gap-2 text-amber-500 font-semibold">
              <input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} />
              <span>{t.maintenanceMode}</span>
            </label>
          </div>
        </div>

        <div className={`${boxCls} space-y-3`}>
          <h2 className="font-serif text-lg font-bold">{t.breakingTickerJson}</h2>
          <textarea rows={5} value={form.breakingTickerJson} onChange={(e) => setForm({ ...form, breakingTickerJson: e.target.value })} className={`${inpCls} font-mono`} />
          <h2 className="font-serif text-lg font-bold pt-2">{t.socialLinksJson}</h2>
          <textarea rows={4} value={form.socialLinksJson} onChange={(e) => setForm({ ...form, socialLinksJson: e.target.value })} className={`${inpCls} font-mono`} />
        </div>

        <div className={`${boxCls} space-y-3`}>
          <h2 className="font-serif text-lg font-bold">{t.footerContentJson}</h2>
          <textarea rows={5} value={form.footerContentJson} onChange={(e) => setForm({ ...form, footerContentJson: e.target.value })} className={`${inpCls} font-mono`} />
          <h2 className="font-serif text-lg font-bold pt-2">{t.featuredConfigJson}</h2>
          <textarea rows={4} value={form.featuredConfigJson} onChange={(e) => setForm({ ...form, featuredConfigJson: e.target.value })} className={`${inpCls} font-mono`} />
        </div>
      </div>

      <div className={`${boxCls} space-y-4`}>
        <div>
          <h2 className="font-serif text-lg font-bold">{t.adsenseSection}</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">{t.adsenseSubtitle}</p>
        </div>
        <div className="flex flex-wrap gap-6 text-xs">
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={adsense.enabled}
              onChange={(e) => setAdsense({ ...adsense, enabled: e.target.checked })}
            />
            <span>{t.adsenseEnabled}</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={adsense.autoAdsEnabled}
              onChange={(e) => setAdsense({ ...adsense, autoAdsEnabled: e.target.checked })}
            />
            <span>{t.adsenseAutoAds}</span>
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">{t.adsensePublisherId}</label>
            <input
              type="text"
              placeholder={t.adsensePublisherPlaceholder}
              value={adsense.publisherId}
              onChange={(e) => setAdsense({ ...adsense, publisherId: e.target.value })}
              className={`${inpCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.adsenseHomeSlot}</label>
            <input
              type="text"
              placeholder="1234567890"
              value={adsense.homeBannerSlot}
              onChange={(e) => setAdsense({ ...adsense, homeBannerSlot: e.target.value })}
              className={`${inpCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.adsenseInlineSlot}</label>
            <input
              type="text"
              placeholder="1234567890"
              value={adsense.articleInlineSlot}
              onChange={(e) => setAdsense({ ...adsense, articleInlineSlot: e.target.value })}
              className={`${inpCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.adsenseFooterSlot}</label>
            <input
              type="text"
              placeholder="1234567890"
              value={adsense.articleFooterSlot}
              onChange={(e) => setAdsense({ ...adsense, articleFooterSlot: e.target.value })}
              className={`${inpCls} font-mono`}
            />
          </div>
        </div>
        <div className="text-[11px] font-mono bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-[var(--text-secondary)]">
          <span className="font-sans font-semibold mr-2">{t.adsenseAdsTxtPreview}</span>
          {buildAdsTxtContent(adsense.publisherId).trim()}
        </div>
      </div>

      <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-widest font-bold bg-[#C5A15B] text-[#101C2C]">
        <Save className="w-4 h-4" />
        <span>{t.saveAll}</span>
      </button>
    </form>
  );
}

export default function AdminSettingsPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).settings;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <SettingsContent />}
    </AdminShell>
  );
}
