"use client";

import React, { useEffect, useRef } from "react";
import { useLanguage } from "./LanguageProvider";
import type { Lang } from "@/lib/i18n";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

const AD_LABELS: Record<Lang, string> = {
  tr: "Reklam",
  uz: "Reklama",
  ru: "Реклама",
  en: "Advertisement",
};

interface AdSenseSlotProps {
  enabled: boolean;
  publisherId: string;
  slotId: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

export function AdSenseSlot({
  enabled,
  publisherId,
  slotId,
  format = "auto",
  className = "",
}: AdSenseSlotProps) {
  const { lang } = useLanguage();
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !publisherId || !slotId || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore ad-blocker or unready script errors cleanly
    }
  }, [enabled, publisherId, slotId]);

  if (!enabled || !publisherId || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label={AD_LABELS[lang]}
      className={`my-6 p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center ${className}`}
    >
      <span className="block text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mb-2">
        {AD_LABELS[lang]}
      </span>
      <div className="min-h-[90px] flex items-center justify-center overflow-hidden">
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client={publisherId}
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
