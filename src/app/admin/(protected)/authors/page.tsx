"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { notifyContentUpdated } from "@/lib/content-sync";

interface AuthorRow {
  id: string;
  name: string;
  slug: string;
  title: string;
  bio: string;
  avatarUrl: string | null;
  email: string | null;
  socialLinks: string;
  isChiefAuthor: boolean;
  _count: { articles: number };
}

function AuthorsContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).authors;
  const [authors, setAuthors] = useState<AuthorRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [email, setEmail] = useState("");
  const [xUrl, setXUrl] = useState("");
  const [telegramUrl, setTelegramUrl] = useState("");
  const [isChiefAuthor, setIsChiefAuthor] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await adminFetch("/api/admin/authors");
    if (res.ok) {
      const data = await res.json();
      setAuthors(data.authors || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setTitle("");
    setBio("");
    setAvatarUrl("");
    setEmail("");
    setXUrl("");
    setTelegramUrl("");
    setIsChiefAuthor(false);
  };

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "authors");
    const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
    const d = await res.json();
    if (res.ok && d.media?.publicUrl) setAvatarUrl(d.media.publicUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = editingId ? `/api/admin/authors/${editingId}` : "/api/admin/authors";
    const method = editingId ? "PATCH" : "POST";
    const res = await adminFetch(url, {
      method,
      body: JSON.stringify({
        name,
        title,
        bio,
        avatarUrl: avatarUrl || null,
        email,
        socialLinks: { x: xUrl, telegram: telegramUrl },
        isChiefAuthor,
        isActive: true,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Error");
      return;
    }
    resetForm();
    notifyContentUpdated();
    await load();
  };

  const inpCls = "w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3.5">
        <h2 className="font-serif text-lg font-bold">{editingId ? t.editHeading : t.newHeading}</h2>
        {error && <p className="text-xs text-red-500">{error}</p>}
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePlaceholder} className={inpCls} />
        <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.titlePlaceholder} className={inpCls} />
        <textarea rows={4} required value={bio} onChange={(e) => setBio(e.target.value)} placeholder={t.bioPlaceholder} className={inpCls} />
        <div className="flex gap-2 items-center">
          <input type="text" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder={t.avatarPlaceholder} className={`flex-1 ${inpCls}`} />
          <label className="px-3 py-2 text-xs border border-[#C5A15B] cursor-pointer inline-flex items-center gap-1">
            <Upload className="w-3.5 h-3.5" />
            <input type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
          </label>
        </div>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.emailPlaceholder} className={inpCls} />
        <div className="grid grid-cols-2 gap-2">
          <input type="url" value={xUrl} onChange={(e) => setXUrl(e.target.value)} placeholder="X / Twitter URL" className={inpCls} />
          <input type="url" value={telegramUrl} onChange={(e) => setTelegramUrl(e.target.value)} placeholder="Telegram URL" className={inpCls} />
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={isChiefAuthor} onChange={(e) => setIsChiefAuthor(e.target.checked)} />
          <span>{t.chiefAuthorLabel}</span>
        </label>
        <div className="flex gap-2">
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#C5A15B] text-[#101C2C]">
            {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{editingId ? t.saveBtn : t.addBtn}</span>
          </button>
          {editingId && <button type="button" onClick={resetForm} className="px-3 py-2 text-xs border border-[var(--border-subtle)]">{t.cancel}</button>}
        </div>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {authors.map((a) => (
          <div key={a.id} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {a.avatarUrl && <img src={a.avatarUrl} alt={a.name} className="w-14 h-14 object-cover border border-[#C5A15B]" />}
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-base font-bold">{a.name}</span>
                  {a.isChiefAuthor && <span className="px-2 py-0.5 text-[10px] bg-[#C5A15B] text-[#101C2C] font-bold">{t.chiefBadge}</span>}
                </div>
                <p className="text-[#A48240] dark:text-[#D8BA7D]">{a.title}</p>
                <p className="text-[var(--text-muted)] line-clamp-2">{a.bio}</p>
                <p className="text-[11px]">{t.articlesCount} <strong>{a._count.articles}</strong></p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingId(a.id);
                setName(a.name);
                setTitle(a.title);
                setBio(a.bio);
                setAvatarUrl(a.avatarUrl || "");
                setEmail(a.email || "");
                setIsChiefAuthor(a.isChiefAuthor);
                try {
                  const s = JSON.parse(a.socialLinks || "{}");
                  setXUrl(s.x || "");
                  setTelegramUrl(s.telegram || "");
                } catch {
                  setXUrl("");
                  setTelegramUrl("");
                }
              }}
              className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] shrink-0"
            >
              {t.editBtn}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminAuthorsPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).authors;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <AuthorsContent />}
    </AdminShell>
  );
}
