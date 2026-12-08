"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search } from "lucide-react";
import { ArticleCard, type ArticleCardData } from "./ArticleCard";
import { useLanguage } from "./LanguageProvider";
import { translateCategoryName } from "@/lib/i18n";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export function SearchClient({ categories }: { categories: CategoryOption[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { lang, t } = useLanguage();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [type, setType] = useState(searchParams.get("type") || "");
  const [tag, setTag] = useState(searchParams.get("tag") || "");
  const [from, setFrom] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("to") || "");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1) || 1);

  const [items, setItems] = useState<ArticleCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResults = useCallback(
    async (
      filters: {
        q: string;
        category: string;
        type: string;
        tag: string;
        from: string;
        to: string;
      },
      targetPage: number
    ) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (filters.q.trim()) params.set("q", filters.q.trim());
      if (filters.category) params.set("category", filters.category);
      if (filters.type) params.set("type", filters.type);
      if (filters.tag.trim()) params.set("tag", filters.tag.trim());
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      params.set("page", String(targetPage));

      try {
        const res = await fetch(`/api/public/articles?${params.toString()}`);
        if (!res.ok) {
          setItems([]);
          setTotal(0);
          setTotalPages(1);
          setError("Ma'lumotlarni yuklashda xatolik yuz berdi.");
          return;
        }
        const data = await res.json();
        setItems(data.items || []);
        setTotal(data.pagination?.total || 0);
        setTotalPages(data.pagination?.totalPages || 1);
      } catch {
        setItems([]);
        setTotal(0);
        setTotalPages(1);
        setError("Tarmoq xatoligi yuz berdi.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Sync state & results whenever URL searchParams change (e.g. from header search or tag links)
  useEffect(() => {
    const nextQ = searchParams.get("q") || "";
    const nextCat = searchParams.get("category") || "";
    const nextType = searchParams.get("type") || "";
    const nextTag = searchParams.get("tag") || "";
    const nextFrom = searchParams.get("from") || "";
    const nextTo = searchParams.get("to") || "";
    const nextPage = Math.max(1, Number(searchParams.get("page") || 1) || 1);

    setQ(nextQ);
    setCategory(nextCat);
    setType(nextType);
    setTag(nextTag);
    setFrom(nextFrom);
    setTo(nextTo);
    setPage(nextPage);

    fetchResults(
      { q: nextQ, category: nextCat, type: nextType, tag: nextTag, from: nextFrom, to: nextTo },
      nextPage
    );
  }, [searchParams, fetchResults]);

  const buildParams = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category) params.set("category", category);
    if (type) params.set("type", type);
    if (tag.trim()) params.set("tag", tag.trim());
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (targetPage > 1) params.set("page", String(targetPage));
    return params;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = buildParams(1);
    const qs = params.toString();
    router.replace(qs ? `/qidiruv?${qs}` : "/qidiruv");
  };

  const handlePageChange = (nextPage: number) => {
    const params = buildParams(nextPage);
    const qs = params.toString();
    router.replace(qs ? `/qidiruv?${qs}` : "/qidiruv");
  };

  const fieldCls =
    "px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]";

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#C5A15B] absolute left-3.5 top-3.5" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.search.placeholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C]"
          >
            {t.search.submit}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={fieldCls}>
            <option value="">{t.search.allCategories}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {translateCategoryName(c.slug, c.name, lang)}
              </option>
            ))}
          </select>

          <select value={type} onChange={(e) => setType(e.target.value)} className={fieldCls}>
            <option value="">{t.search.allTypes}</option>
            <option value="NEWS">{t.search.typeNews}</option>
            <option value="ANALYSIS">{t.search.typeAnalysis}</option>
            <option value="OPINION">{t.search.typeOpinion}</option>
            <option value="SPONSORED">{t.search.typeSponsored}</option>
          </select>

          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder={t.search.tagPlaceholder}
            className={fieldCls}
          />

          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label={t.search.fromLabel}
            className={fieldCls}
          />

          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label={t.search.toLabel}
            className={fieldCls}
          />
        </div>
      </form>

      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-[#C5A15B]" />
          {t.search.resultsCount} <strong>{total}</strong>
        </span>
      </div>

      {error && (
        <div className="bg-[var(--bg-surface)] border border-red-500/50 p-4 text-xs text-red-500">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[var(--text-muted)]">{t.search.loading}</div>
      ) : items.length === 0 ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-muted)]">
          {t.search.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handlePageChange(p)}
              className={`px-3.5 py-1.5 text-xs border ${
                p === page
                  ? "bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C]"
                  : "border-[var(--border-subtle)] hover:border-[#C5A15B]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
