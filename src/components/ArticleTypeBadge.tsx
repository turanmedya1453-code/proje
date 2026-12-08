"use client";

import React from "react";
import { useLanguage } from "./LanguageProvider";

const TYPE_STYLES: Record<string, string> = {
  NEWS: "bg-[#101C2C] text-[#F5F2EA] border-[#101C2C] dark:bg-[#243A57] dark:border-[#37537A]",
  ANALYSIS: "bg-[#C5A15B]/15 text-[#8A6A2C] border-[#C5A15B]/50 dark:text-[#D8BA7D]",
  OPINION: "bg-[#C5A15B] text-[#101C2C] border-[#C5A15B] font-semibold",
  SPONSORED: "bg-[#9299A3]/20 text-[#3B4656] border-[#9299A3]/50 dark:text-[#D4D0C5]",
};

export function ArticleTypeBadge({
  articleType,
  showDisclaimer = false,
}: {
  articleType: string;
  showDisclaimer?: boolean;
}) {
  const { t } = useLanguage();
  const key = (articleType in t.badges ? articleType : "NEWS") as keyof typeof t.badges;
  const meta = t.badges[key];
  const className = TYPE_STYLES[key] ?? TYPE_STYLES.NEWS;

  return (
    <div className="inline-flex flex-col gap-1">
      <span
        className={`inline-flex items-center px-2.5 py-0.5 text-[10px] tracking-[0.14em] uppercase font-semibold border ${className}`}
      >
        {meta.label}
      </span>
      {showDisclaimer && (
        <span className="text-xs text-[var(--text-muted)]">{meta.description}</span>
      )}
    </div>
  );
}
