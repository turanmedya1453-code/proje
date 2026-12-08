"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Clock,
  Eye,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  FileEdit,
  Shield,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { useAdminPath } from "@/components/admin/AdminPathContext";

interface DashboardData {
  metrics: {
    totalArticles: number;
    publishedArticles: number;
    draftArticles: number;
    scheduledArticles: number;
    totalViews: number;
    activeSubscribers: number;
    totalSubscribers: number;
    unreadContacts: number;
  };
  topArticles: {
    id: string;
    title: string;
    slug: string;
    viewCount: number;
    articleType: string;
    category: { name: string };
  }[];
  recentComments: {
    id: string;
    authorName: string;
    body: string;
    status: string;
    createdAt: string;
    article: { title: string; slug: string };
  }[];
  recentAudits: {
    id: string;
    action: string;
    resourceType: string;
    createdAt: string;
    user: { fullName: string; username: string } | null;
  }[];
  categoryChart: { name: string; count: number }[];
  typeDistribution: Record<string, number>;
}

function DashboardContent() {
  const { lang } = useLanguage();
  const { href } = useAdminPath();
  const t = getAdminDict(lang).dashboard;
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [cronMsg, setCronMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/dashboard");
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const triggerScheduled = async () => {
    const res = await adminFetch("/api/cron/publish", { method: "POST" });
    const d = await res.json();
    setCronMsg(`${d.processedCount || 0}`);
    await load();
  };

  if (loading || !data) {
    return <div className="py-12 text-center text-sm text-[var(--text-muted)]">{t.loading}</div>;
  }

  const maxCat = Math.max(1, ...data.categoryChart.map((c) => c.count));
  const totalTypes = Math.max(
    1,
    Object.values(data.typeDistribution).reduce((acc, v) => acc + v, 0)
  );

  const cards = [
    { label: t.kpiTotal, value: data.metrics.totalArticles, icon: <FileText className="w-5 h-5 text-[#C5A15B]" /> },
    { label: t.kpiPublished, value: data.metrics.publishedArticles, icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" /> },
    { label: t.kpiDraft, value: data.metrics.draftArticles, icon: <FileEdit className="w-5 h-5 text-amber-500" /> },
    { label: t.kpiScheduled, value: data.metrics.scheduledArticles, icon: <Clock className="w-5 h-5 text-sky-500" /> },
    { label: t.kpiViews, value: data.metrics.totalViews.toLocaleString("en-US"), icon: <Eye className="w-5 h-5 text-[#C5A15B]" /> },
    { label: t.kpiSubscribers, value: data.metrics.activeSubscribers, icon: <Mail className="w-5 h-5 text-[#C5A15B]" /> },
  ];

  const cardCls = "bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4";

  return (
    <div className="space-y-8">
      {cronMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 text-xs flex items-center justify-between">
          <span>{t.checkScheduled}: {cronMsg}</span>
          <button type="button" onClick={() => setCronMsg("")} className="underline">{t.close}</button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {c.label}
              </span>
              {c.icon}
            </div>
            <div className="font-serif text-2xl font-bold">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`lg:col-span-7 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold">{t.byCategory}</h2>
            <button
              type="button"
              onClick={triggerScheduled}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[#C5A15B]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span>{t.checkScheduled}</span>
            </button>
          </div>
          <div className="space-y-3 pt-2">
            {data.categoryChart.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-[var(--text-muted)]">{c.count} {t.unitCount}</span>
                </div>
                <div className="h-2.5 bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-[#C5A15B] transition-all duration-300"
                    style={{ width: `${Math.round((c.count / maxCat) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`lg:col-span-5 ${cardCls}`}>
          <h2 className="font-serif text-lg font-bold">{t.byType}</h2>
          <div className="space-y-3 pt-2">
            {[
              { key: "NEWS", label: t.typeNews, color: "bg-[#101C2C] dark:bg-[#37537A]" },
              { key: "ANALYSIS", label: t.typeAnalysis, color: "bg-[#C5A15B]" },
              { key: "OPINION", label: t.typeOpinion, color: "bg-[#0D8A9E]" },
              { key: "SPONSORED", label: t.typeSponsored, color: "bg-[#9299A3]" },
            ].map((item) => {
              const count = data.typeDistribution[item.key] || 0;
              const pct = Math.round((count / totalTypes) * 100);
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{item.label}</span>
                    <span className="font-semibold">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 bg-[var(--bg-elevated)]">
                    <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pt-4 border-t border-[var(--border-subtle)] text-xs flex justify-between">
            <span>{t.unreadContacts}</span>
            <Link href={href("/comments")} className="font-bold text-[#C5A15B] hover:underline">
              {data.metrics.unreadContacts} {t.unitCount} →
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={cardCls}>
          <h2 className="font-serif text-lg font-bold">{t.topArticles}</h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.topArticles.map((a) => (
              <div key={a.id} className="py-2.5 flex items-start justify-between gap-3">
                <Link href={href(`/articles/${a.id}`)} className="text-sm font-medium hover:text-[#C5A15B] line-clamp-2">
                  {a.title}
                </Link>
                <span className="text-xs font-mono text-[#C5A15B] shrink-0">
                  {a.viewCount.toLocaleString("en-US")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#C5A15B]" />
              <span>{t.recentComments}</span>
            </h2>
            <Link href={href("/comments")} className="text-xs text-[#C5A15B] hover:underline">{t.all}</Link>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.recentComments.map((c) => (
              <div key={c.id} className="py-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{c.authorName}</span>
                  <span className="px-1.5 py-0.5 text-[10px] border border-[var(--border-subtle)]">
                    {c.status}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{c.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#C5A15B]" />
              <span>{t.recentAudits}</span>
            </h2>
            <Link href={href("/audit")} className="text-xs text-[#C5A15B] hover:underline">{t.journal}</Link>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.recentAudits.map((log) => (
              <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                <div className="font-mono font-semibold text-[#A48240] dark:text-[#D8BA7D]">{log.action}</div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>{log.user?.fullName || t.systemUser}</span>
                  <span>{new Date(log.createdAt).toISOString().slice(11, 19)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { lang } = useLanguage();
  const { href } = useAdminPath();
  const t = getAdminDict(lang).dashboard;

  return (
    <AdminShell
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <Link
          href={href("/articles/new")}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-wider font-bold bg-[#C5A15B] text-[#101C2C] hover:bg-[#D8BA7D]"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newArticle}</span>
        </Link>
      }
    >
      {() => <DashboardContent />}
    </AdminShell>
  );
}
