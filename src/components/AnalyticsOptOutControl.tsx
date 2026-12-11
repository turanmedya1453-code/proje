"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { Lang } from "@/lib/i18n";

const LABELS: Record<
  Lang,
  {
    title: string;
    activeText: string;
    optedOutText: string;
    dntText: string;
    optOutBtn: string;
    optInBtn: string;
  }
> = {
  tr: {
    title: "KVKK Ziyaretçi Analiz Tercihiniz",
    activeText: "Ziyaretçi analizi ve performans ölçümü şu anda açık. Dilerseniz tek tıkla kapatabilirsiniz.",
    optedOutText: "Ziyaretçi analizi bu tarayıcıda devre dışı bırakıldı.",
    dntText: "Tarayıcınızda 'Takip Etme (Do Not Track / GPC)' açık olduğu için analitik izleme otomatik kapalıdır.",
    optOutBtn: "Analitik Takibi Devre Dışı Bırak",
    optInBtn: "Analitik Takibe İzin Ver",
  },
  uz: {
    title: "KVKK va Maxfiylik tanlovingiz",
    activeText: "Tashrif tahlili hozir faol. Istalgan vaqtda bir tugma bilan o‘chirishingiz mumkin.",
    optedOutText: "Ushbu brauzerda tashrif tahlili o‘chirilgan.",
    dntText: "Brauzeringizda 'Do Not Track / GPC' faol bo‘lgani uchun kuzatuv avtomatik o‘chirilgan.",
    optOutBtn: "Tahlilni o‘chirish",
    optInBtn: "Tahlilga ruxsat berish",
  },
  ru: {
    title: "Настройка приватности и аналитики (KVKK)",
    activeText: "Аналитика посещений сейчас активна. Вы можете отключить её в один клик.",
    optedOutText: "Сбор аналитики для этого браузера отключён.",
    dntText: "В вашем браузере включён режим Do Not Track / GPC — аналитика автоматически отключена.",
    optOutBtn: "Отключить аналитику",
    optInBtn: "Включить аналитику",
  },
  en: {
    title: "Privacy & Analytics Preference (KVKK)",
    activeText: "Visitor analytics measurement is currently active. You may opt out at any time.",
    optedOutText: "Visitor analytics tracking is disabled on this browser.",
    dntText: "Your browser has Do Not Track / GPC enabled, so analytics tracking is automatically disabled.",
    optOutBtn: "Opt Out of Analytics",
    optInBtn: "Enable Analytics",
  },
};

export function AnalyticsOptOutControl() {
  const { lang } = useLanguage();
  const l = LABELS[lang];
  const [optedOut, setOptedOut] = useState(false);
  const [dnt, setDnt] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/public/analytics/privacy", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { optedOut?: boolean; dnt?: boolean } | null) => {
        if (d) {
          setOptedOut(Boolean(d.optedOut));
          setDnt(Boolean(d.dnt));
        }
      })
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded) return null;

  const toggle = async (nextOptOut: boolean) => {
    setBusy(true);
    try {
      const res = await fetch("/api/public/analytics/privacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optOut: nextOptOut }),
      });
      if (res.ok) {
        const d = (await res.json()) as { optedOut: boolean };
        setOptedOut(d.optedOut);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 p-5 bg-[var(--bg-surface)] border border-[#C5A15B]/50 space-y-3">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-[#A48240] dark:text-[#D8BA7D]">
        <ShieldCheck className="w-4 h-4" />
        <span>{l.title}</span>
      </div>
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
        {dnt ? l.dntText : optedOut ? l.optedOutText : l.activeText}
      </p>
      {!dnt && (
        <button
          type="button"
          disabled={busy}
          onClick={() => toggle(!optedOut)}
          className="px-4 py-2 text-xs font-semibold border border-[#C5A15B] text-[var(--text-primary)] hover:bg-[#C5A15B] hover:text-[#101C2C] transition-colors"
        >
          {optedOut ? l.optInBtn : l.optOutBtn}
        </button>
      )}
    </div>
  );
}
