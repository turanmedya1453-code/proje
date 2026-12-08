"use client";

import React from "react";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import { ArticleTypeBadge } from "./ArticleTypeBadge";
import { useLanguage } from "./LanguageProvider";
import { formatLocalizedDate, translateCategoryName } from "@/lib/i18n";
import { translateArticleFields } from "@/lib/i18n-content";

export interface ArticleCardData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  coverImageAlt: string;
  articleType: string;
  isAuthorColumn?: boolean;
  readingTimeMinutes: number;
  viewCount: number;
  publishedAt: Date | string | null;
  category: { name: string; slug: string };
  author: { name: string; slug: string; title: string; avatarUrl: string | null; isChiefAuthor?: boolean };
}

export function ArticleCard({
  article,
  variant = "standard",
}: {
  article: ArticleCardData;
  variant?: "standard" | "compact" | "opinion";
}) {
  const { lang, t } = useLanguage();
  const localized = translateArticleFields(article.slug, article, lang);
  const categoryName = translateCategoryName(article.category.slug, article.category.name, lang);
  const categoryHref =
    article.category.slug === "mualliflik-maqolalari"
      ? "/muallif-qalamidan"
      : `/kategoriya/${article.category.slug}`;

  if (variant === "compact") {
    return (
      <article className="py-3.5 border-b border-[var(--border-subtle)] last:border-b-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <Link
            href={categoryHref}
            className="text-[11px] uppercase tracking-wider font-semibold text-[#A48240] dark:text-[#D8BA7D]"
          >
            {categoryName}
          </Link>
          <span className="text-[11px] text-[var(--text-muted)]">
            {formatLocalizedDate(article.publishedAt, lang)}
          </span>
        </div>
        <Link href={`/maqola/${article.slug}`} className="group block">
          <h3 className="font-serif text-base font-bold leading-snug group-hover:text-[#A48240] dark:group-hover:text-[#D8BA7D] transition-colors">
            {localized.title}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <Link href={`/muallif/${article.author.slug}`} className="hover:underline">
            {article.author.name}
          </Link>
          <span>•</span>
          <span>
            {article.readingTimeMinutes} {t.home.minuteShort}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex flex-col bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden transition-colors hover:border-[#C5A15B] ${
        variant === "opinion" ? "border-t-2 border-t-[#C5A15B]" : ""
      }`}
    >
      {article.coverImageUrl && (
        <Link href={`/maqola/${article.slug}`} className="block overflow-hidden aspect-[16/9] bg-[#101C2C]">
          <img
            src={article.coverImageUrl}
            alt={article.coverImageAlt || article.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
      )}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={categoryHref}
              className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#A48240] dark:text-[#D8BA7D]"
            >
              {categoryName}
            </Link>
            <ArticleTypeBadge articleType={article.articleType} />
          </div>
          <Link href={`/maqola/${article.slug}`} className="block">
            <h3 className="font-serif text-xl font-bold leading-snug text-[var(--text-primary)] group-hover:text-[#A48240] dark:group-hover:text-[#D8BA7D] transition-colors">
              {localized.title}
            </h3>
          </Link>
          <p className="text-sm text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
            {localized.excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <Link href={`/muallif/${article.author.slug}`} className="font-medium hover:text-[var(--text-primary)]">
            {article.author.name}
          </Link>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.readingTimeMinutes} {t.home.minuteShort}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {article.viewCount.toLocaleString("en-US")}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
