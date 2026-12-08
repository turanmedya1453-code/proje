"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { notifyContentUpdated } from "@/lib/content-sync";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  parentId: string | null;
  parent: { id: string; name: string } | null;
  sortOrder: number;
  showInNav: boolean;
  isActive: boolean;
  _count: { articles: number };
}

function CategoriesContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).categories;
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [parentId, setParentId] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [showInNav, setShowInNav] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await adminFetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl("");
    setParentId("");
    setSortOrder(0);
    setShowInNav(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories";
    const method = editingId ? "PATCH" : "POST";
    const res = await adminFetch(url, {
      method,
      body: JSON.stringify({
        name,
        slug: slug || undefined,
        description,
        imageUrl: imageUrl || null,
        parentId: parentId || null,
        sortOrder: Number(sortOrder) || 0,
        showInNav,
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

  const handleDelete = async (id: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    const res = await adminFetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Error");
      return;
    }
    notifyContentUpdated();
    await load();
  };

  const inpCls = "w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold">{editingId ? t.editHeading : t.newHeading}</h2>
        {error && <p className="text-xs text-red-500">{error}</p>}
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePlaceholder} className={inpCls} />
        <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={t.slugPlaceholder} className={inpCls} />
        <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.descPlaceholder} className={inpCls} />
        <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder={t.imagePlaceholder} className={inpCls} />
        <select value={parentId} onChange={(e) => setParentId(e.target.value)} className={inpCls}>
          <option value="">{t.rootOption}</option>
          {categories
            .filter((c) => c.id !== editingId)
            .map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
        </select>
        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={showInNav} onChange={(e) => setShowInNav(e.target.checked)} />
            <span>{t.showInNav}</span>
          </label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="w-16 px-2 py-1 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
            title={t.sortOrderTitle}
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#C5A15B] text-[#101C2C]">
            {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{editingId ? t.updateBtn : t.createBtn}</span>
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="px-3 py-2 text-xs border border-[var(--border-subtle)]">{t.cancel}</button>
          )}
        </div>
      </form>

      <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
            <tr>
              <th className="p-3">{t.colName}</th>
              <th className="p-3">{t.colSlug}</th>
              <th className="p-3">{t.colParent}</th>
              <th className="p-3">{t.colArticles}</th>
              <th className="p-3 text-right">{t.colAction}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-3 font-semibold">{cat.name}</td>
                <td className="p-3 font-mono">{cat.slug}</td>
                <td className="p-3">{cat.parent?.name || "—"}</td>
                <td className="p-3">{cat._count.articles}</td>
                <td className="p-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setName(cat.name);
                      setSlug(cat.slug);
                      setDescription(cat.description);
                      setImageUrl(cat.imageUrl || "");
                      setParentId(cat.parentId || "");
                      setSortOrder(cat.sortOrder);
                      setShowInNav(cat.showInNav);
                    }}
                    className="px-2.5 py-1 border border-[var(--border-subtle)]"
                  >
                    {t.editBtn}
                  </button>
                  <button type="button" onClick={() => handleDelete(cat.id)} className="p-1 text-red-500">
                    <Trash2 className="w-3.5 h-3.5 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).categories;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <CategoriesContent />}
    </AdminShell>
  );
}
