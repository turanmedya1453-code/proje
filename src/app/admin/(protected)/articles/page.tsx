"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Edit, ExternalLink } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { useAdminPath } from "@/components/admin/AdminPathContext";

interface ArticleRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  articleType: string;
  viewCount: number;
  updatedAt: string;
  category: { name: string };
  author: { name: string };
}

function ArticlesList() {
  const { lang } = useLanguage();
  const { href } = useAdminPath();
  const t = getAdminDict(lang).articles;
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (typeFilter !== "ALL") params.set("type", typeFilter);
    if (q.trim()) params.set("q", q.trim());
    const res = await adminFetch(`/api/admin/articles?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setArticles(data.articles || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, typeFilter]);

  const fieldCls =
    "px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]";

  return (
    <div className="space-y-6">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#C5A15B] absolute left-3 top-2.5" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder={t.searchPlaceholder}
            className={`w-full pl-9 pr-3 ${fieldCls}`}
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fieldCls}>
          <option value="ALL">{t.allStatuses}</option>
          <option value="PUBLISHED">{t.statusPublished}</option>
          <option value="DRAFT">{t.statusDraft}</option>
          <option value="SCHEDULED">{t.statusScheduled}</option>
          <option value="UNPUBLISHED">{t.statusUnpublished}</option>
          <option value="ARCHIVED">{t.statusArchived}</option>
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={fieldCls}>
          <option value="ALL">{t.allTypes}</option>
          <option value="NEWS">{t.typeNews}</option>
          <option value="ANALYSIS">{t.typeAnalysis}</option>
          <option value="OPINION">{t.typeOpinion}</option>
          <option value="SPONSORED">{t.typeSponsored}</option>
        </select>
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 text-xs font-semibold bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C]"
        >
          {t.filterBtn}
        </button>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] uppercase tracking-wider text-[11px]">
            <tr>
              <th className="p-3.5">{t.colTitle}</th>
              <th className="p-3.5">{t.colType}</th>
              <th className="p-3.5">{t.colCategory}</th>
              <th className="p-3.5">{t.colAuthor}</th>
              <th className="p-3.5">{t.colStatus}</th>
              <th className="p-3.5">{t.colViews}</th>
              <th className="p-3.5 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {loading ? (
              <tr><td colSpan={7} className="p-6 text-center">{t.loading}</td></tr>
            ) : articles.length === 0 ? (
              <tr><td colSpan={7} className="p-6 text-center">{t.empty}</td></tr>
            ) : (
              articles.map((art) => (
                <tr key={art.id} className="hover:bg-[var(--bg-elevated)]">
                  <td className="p-3.5 font-medium max-w-sm">
                    <Link href={href(`/articles/${art.id}`)} className="hover:text-[#C5A15B] font-semibold">
                      {art.title}
                    </Link>
                  </td>
                  <td className="p-3.5">{art.articleType}</td>
                  <td className="p-3.5">{art.category.name}</td>
                  <td className="p-3.5">{art.author.name}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 border border-[#C5A15B]/40 text-[10px] font-semibold">
                      {art.status}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono">{art.viewCount}</td>
                  <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                    <Link
                      href={href(`/articles/${art.id}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--border-subtle)] hover:border-[#C5A15B]"
                    >
                      <Edit className="w-3 h-3" />
                      <span>{t.edit}</span>
                    </Link>
                    {art.status === "PUBLISHED" && (
                      <Link
                        href={`/maqola/${art.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--border-subtle)]"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminArticlesPage() {
  const { lang } = useLanguage();
  const { href } = useAdminPath();
  const t = getAdminDict(lang).articles;

  return (
    <AdminShell
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <Link
          href={href("/articles/new")}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-wider font-bold bg-[#C5A15B] text-[#101C2C]"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newArticle}</span>
        </Link>
      }
    >
      {() => <ArticlesList />}
    </AdminShell>
  );
}
