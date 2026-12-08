"use client";

import React, { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold mr-1">
        <Share2 className="w-3.5 h-3.5 text-[#C5A15B]" />
        {t.article.share}
      </span>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B] transition-colors"
      >
        Telegram
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B] transition-colors"
      >
        X / Twitter
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B] transition-colors"
      >
        LinkedIn
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B] transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[#C5A15B]" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? t.article.copied : t.article.copyLink}</span>
      </button>
    </div>
  );
}
