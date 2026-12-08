"use client";

import React, { useEffect, useState } from "react";
import { Download, Send } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

interface SubRow {
  id: string;
  email: string;
  name: string;
  status: string;
  source: string;
  subscribedAt: string;
}

interface CampaignRow {
  id: string;
  subject: string;
  recipientCount: number;
  deliveryMode: string;
  sentAt: string;
}

function NewsletterContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).newsletter;
  const [subscribers, setSubscribers] = useState<SubRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await adminFetch("/api/admin/newsletter");
    if (res.ok) {
      const d = await res.json();
      setSubscribers(d.subscribers || []);
      setCampaigns(d.campaigns || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (sub: SubRow) => {
    await adminFetch("/api/admin/newsletter", {
      method: "PATCH",
      body: JSON.stringify({
        id: sub.id,
        status: sub.status === "ACTIVE" ? "UNSUBSCRIBED" : "ACTIVE",
      }),
    });
    await load();
  };

  const sendCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await adminFetch("/api/admin/newsletter", {
      method: "POST",
      body: JSON.stringify({ subject, bodyHtml }),
    });
    if (res.ok) {
      setMsg(t.sentMsg);
      setSubject("");
      setBodyHtml("");
      await load();
    }
  };

  const inpCls = "w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]";

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={sendCampaign} className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold">{t.sendTitle}</h2>
          {msg && <p className="text-xs text-emerald-500">{msg}</p>}
          <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={t.subjectPlaceholder} className={inpCls} />
          <textarea required rows={6} value={bodyHtml} onChange={(e) => setBodyHtml(e.target.value)} placeholder="<p>...</p>" className={inpCls} />
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#C5A15B] text-[#101C2C]">
            <Send className="w-3.5 h-3.5" />
            <span>{t.sendBtn}</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold">{t.subscribersTitle} ({subscribers.length})</h2>
            <a href="/api/admin/newsletter?export=csv" className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#C5A15B]">
              <Download className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span>{t.exportCsv}</span>
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2">{t.colEmail}</th>
                  <th className="py-2">{t.colName}</th>
                  <th className="py-2">{t.colStatus}</th>
                  <th className="py-2 text-right">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5">{s.email}</td>
                    <td className="py-2.5">{s.name || "—"}</td>
                    <td className="py-2.5">{s.status}</td>
                    <td className="py-2.5 text-right">
                      <button type="button" onClick={() => toggleStatus(s)} className="px-2 py-1 border border-[var(--border-subtle)]">
                        {s.status === "ACTIVE" ? t.unsubscribeBtn : t.activateBtn}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {campaigns.length > 0 && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
          <h3 className="font-serif text-lg font-bold">{t.campaignsTitle}</h3>
          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {campaigns.map((c) => (
              <div key={c.id} className="py-2.5 flex justify-between">
                <span><strong>{c.subject}</strong> ({c.recipientCount} {t.recipientsLabel})</span>
                <span className="font-mono text-[var(--text-muted)]">{c.deliveryMode} • {new Date(c.sentAt).toISOString().slice(0, 16).replace("T", " ")}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminNewsletterPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).newsletter;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <NewsletterContent />}
    </AdminShell>
  );
}
