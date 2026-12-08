"use client";

import React, { useEffect, useState } from "react";
import { Check, Ban, Trash2, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { notifyContentUpdated } from "@/lib/content-sync";

interface CommentRow {
  id: string;
  authorName: string;
  authorEmail: string;
  body: string;
  status: string;
  spamScore: number;
  createdAt: string;
  article: { title: string; slug: string };
}

interface BlockedRow {
  id: string;
  emailOrIp: string;
  reason: string;
  createdAt: string;
}

interface ContactRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

function CommentsAndContactsContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).comments;
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [blocked, setBlocked] = useState<BlockedRow[]>([]);
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const load = async () => {
    const [cRes, msgRes] = await Promise.all([
      adminFetch(`/api/admin/comments?status=${statusFilter}`),
      adminFetch("/api/admin/contact"),
    ]);
    if (cRes.ok) {
      const d = await cRes.json();
      setComments(d.comments || []);
      setBlocked(d.blocked || []);
    }
    if (msgRes.ok) {
      const md = await msgRes.json();
      setContacts(md.messages || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const actComment = async (id: string, action: string) => {
    await adminFetch("/api/admin/comments", {
      method: "PATCH",
      body: JSON.stringify({ id, action }),
    });
    notifyContentUpdated();
    await load();
  };

  const unblock = async (unblockId: string) => {
    await adminFetch(`/api/admin/comments?unblockId=${encodeURIComponent(unblockId)}`, {
      method: "DELETE",
    });
    notifyContentUpdated();
    await load();
  };

  const markContactRead = async (id: string, isRead: boolean) => {
    await adminFetch("/api/admin/contact", {
      method: "PATCH",
      body: JSON.stringify({ id, isRead }),
    });
    await load();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">{t.moderationTitle}</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
          >
            <option value="ALL">{t.all}</option>
            <option value="PENDING">{t.pending}</option>
            <option value="APPROVED">{t.approved}</option>
            <option value="SPAM">{t.spam}</option>
            <option value="REJECTED">{t.rejected}</option>
          </select>
        </div>

        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <strong>{c.authorName}</strong> ({c.authorEmail}) • {t.articleLabel} <em>{c.article.title}</em>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 border border-[#C5A15B]/40 text-[10px] font-bold">{c.status}</span>
                  {c.spamScore > 0 && <span className="text-amber-500">Spam: {c.spamScore}%</span>}
                </div>
              </div>
              <p className="text-sm">{c.body}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                <button type="button" onClick={() => actComment(c.id, "APPROVE")} className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 text-white">
                  <Check className="w-3 h-3" /> {t.approve}
                </button>
                <button type="button" onClick={() => actComment(c.id, "REJECT")} className="px-2.5 py-1 border border-[var(--border-subtle)]">
                  {t.reject}
                </button>
                <button type="button" onClick={() => actComment(c.id, "SPAM")} className="inline-flex items-center gap-1 px-2.5 py-1 border border-amber-600 text-amber-600">
                  <ShieldAlert className="w-3 h-3" /> {t.markSpam}
                </button>
                <button type="button" onClick={() => actComment(c.id, "BLOCK_AUTHOR")} className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-600 text-red-500">
                  <Ban className="w-3 h-3" /> {t.blockUser}
                </button>
                <button type="button" onClick={() => actComment(c.id, "DELETE")} className="inline-flex items-center gap-1 px-2.5 py-1 text-red-500">
                  <Trash2 className="w-3 h-3" /> {t.deleteBtn}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {blocked.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
          <h3 className="font-serif text-lg font-bold">{t.blockedTitle}</h3>
          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {blocked.map((b) => (
              <div key={b.id} className="py-2 flex items-center justify-between">
                <span><strong className="font-mono">{b.emailOrIp}</strong> — {b.reason}</span>
                <button type="button" onClick={() => unblock(b.id)} className="px-2.5 py-1 border border-[var(--border-subtle)]">{t.unblock}</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold">{t.contactsTitle} ({contacts.length})</h2>
        <div className="space-y-3">
          {contacts.map((m) => (
            <div key={m.id} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <strong>{m.subject}</strong>
                <button
                  type="button"
                  onClick={() => markContactRead(m.id, !m.isRead)}
                  className="px-2.5 py-1 border border-[#C5A15B]"
                >
                  {m.isRead ? t.readStatus : t.markRead}
                </button>
              </div>
              <p className="text-[var(--text-muted)]">{m.name} ({m.email}) • {new Date(m.createdAt).toISOString().slice(0, 16).replace("T", " ")}</p>
              <p className="text-sm">{m.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AdminCommentsPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).comments;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <CommentsAndContactsContent />}
    </AdminShell>
  );
}
