"use client";

import React, { useEffect, useState } from "react";
import { Upload, Search, Copy, Trash2, Check, Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

interface MediaItem {
  id: string;
  originalName: string;
  publicUrl: string;
  mimeType: string;
  mediaKind: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  sha256: string;
  folder: string;
  altText: string;
  caption: string;
  createdAt: string;
}

function MediaLibraryContent({ canDelete }: { canDelete: boolean }) {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).media;
  const [items, setItems] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [folderFilter, setFolderFilter] = useState("all");
  const [q, setQ] = useState("");
  const [uploadFolder, setUploadFolder] = useState("general");
  const [uploadAlt, setUploadAlt] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (folderFilter !== "all") params.set("folder", folderFilter);
    if (q.trim()) params.set("q", q.trim());
    const res = await adminFetch(`/api/admin/media?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
      setFolders(data.folders || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderFilter]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    setMsg("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", uploadFolder || "general");
    fd.append("altText", uploadAlt);
    const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
    const data = await res.json();
    e.target.value = "";
    if (!res.ok) {
      setErr(data.error || "Error");
      return;
    }
    setMsg(data.duplicate ? data.message : t.uploadedMsg);
    setUploadAlt("");
    await load();
  };

  const saveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await adminFetch(`/api/admin/media/${editing.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        altText: editing.altText,
        caption: editing.caption,
        folder: editing.folder,
      }),
    });
    if (res.ok) {
      setEditing(null);
      await load();
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    const res = await adminFetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  const inpCls = "w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]";

  return (
    <div className="space-y-6">
      {err && <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-xs">{err}</div>}
      {msg && <div className="p-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-300 text-xs">{msg}</div>}

      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold mb-1">{t.folderLabel}</label>
          <input type="text" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} placeholder="general" className={inpCls} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">{t.altLabel}</label>
          <input type="text" value={uploadAlt} onChange={(e) => setUploadAlt(e.target.value)} placeholder={t.altPlaceholder} className={inpCls} />
        </div>
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#C5A15B] text-[#101C2C] cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{t.uploadBtn}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#C5A15B] absolute left-3 top-2.5" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder={t.searchPlaceholder}
            className={`pl-9 ${inpCls}`}
          />
        </div>
        <select
          value={folderFilter}
          onChange={(e) => setFolderFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
        >
          <option value="all">{t.allFolders}</option>
          {folders.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <button type="button" onClick={load} className="px-4 py-2 text-xs bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C] font-semibold">
          {t.searchBtn}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div key={item.id} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden flex flex-col">
            <div className="h-44 bg-[#0B1E33] flex items-center justify-center overflow-hidden">
              {item.mediaKind === "VIDEO" ? (
                <video src={item.publicUrl} controls className="max-h-44 w-full" />
              ) : (
                <img src={item.publicUrl} alt={item.altText || item.originalName} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-4 space-y-2 flex-1 flex flex-col justify-between text-xs">
              <div className="space-y-1">
                <p className="font-semibold truncate">{item.originalName}</p>
                <p className="text-[var(--text-muted)]">
                  {t.folderPrefix} <span className="font-mono">{item.folder}</span> • {(item.sizeBytes / 1024).toFixed(1)} KB
                  {item.width && item.height ? ` • ${item.width}×${item.height}` : ""}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">
                  SHA-256: <span className="font-mono">{item.sha256.slice(0, 16)}…</span>
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(item.publicUrl);
                    setCopiedId(item.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 border border-[var(--border-subtle)]"
                >
                  {copiedId === item.id ? <Check className="w-3 h-3 text-[#C5A15B]" /> : <Copy className="w-3 h-3" />}
                  <span>URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="px-2 py-1 border border-[var(--border-subtle)]"
                >
                  {t.edit}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="p-1 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={saveMeta} className="bg-[var(--bg-surface)] border border-[#C5A15B] max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold">{t.editModalTitle}</h3>
            <div>
              <label className="block text-xs mb-1">{t.folderLabel}</label>
              <input type="text" value={editing.folder} onChange={(e) => setEditing({ ...editing, folder: e.target.value })} className={inpCls} />
            </div>
            <div>
              <label className="block text-xs mb-1">Alt Text</label>
              <input type="text" value={editing.altText} onChange={(e) => setEditing({ ...editing, altText: e.target.value })} className={inpCls} />
            </div>
            <div>
              <label className="block text-xs mb-1">{t.captionLabel}</label>
              <input type="text" value={editing.caption} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} className={inpCls} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs border border-[var(--border-subtle)]">{t.cancel}</button>
              <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold bg-[#C5A15B] text-[#101C2C]">
                <Save className="w-3.5 h-3.5" />
                <span>{t.save}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminMediaPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).media;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {(session) => <MediaLibraryContent canDelete={(session.permissions || []).includes("media.delete")} />}
    </AdminShell>
  );
}
