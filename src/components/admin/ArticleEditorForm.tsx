"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, ExternalLink, History, RotateCcw, Save, Send, Clock, Trash2, Upload, Plus } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { RichTextEditor } from "./RichTextEditor";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { useAdminPath } from "./AdminPathContext";
import { notifyContentUpdated } from "@/lib/content-sync";

interface CategoryOpt {
  id: string;
  name: string;
}

interface AuthorOpt {
  id: string;
  name: string;
}

interface RevisionItem {
  id: string;
  revisionNumber: number;
  title: string;
  changeSummary: string;
  createdAt: string;
  editedBy: { fullName: string };
}

export function ArticleEditorForm({
  articleId,
  canPublish,
  canDelete,
}: {
  articleId?: string;
  canPublish: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const { href } = useAdminPath();
  const t = getAdminDict(lang).editor;
  const [loading, setLoading] = useState(Boolean(articleId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [autosaveNote, setAutosaveNote] = useState("");

  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [authors, setAuthors] = useState<AuthorOpt[]>([]);
  const [internalArticles, setInternalArticles] = useState<{ id: string; title: string; slug: string }[]>([]);
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentHtml, setContentHtml] = useState("<p></p>");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverImageAlt, setCoverImageAlt] = useState("");
  const [coverImageCaption, setCoverImageCaption] = useState("");
  const [articleType, setArticleType] = useState("NEWS");
  const [status, setStatus] = useState("DRAFT");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [isEditorsPick, setIsEditorsPick] = useState(false);
  const [isAuthorColumn, setIsAuthorColumn] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [changeSummary, setChangeSummary] = useState("");
  const [sources, setSources] = useState<{ label: string; url: string }[]>([]);

  const [showPreview, setShowPreview] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const loadData = async () => {
    try {
      const [catRes, authRes, listRes] = await Promise.all([
        adminFetch("/api/admin/categories"),
        adminFetch("/api/admin/authors"),
        adminFetch("/api/admin/articles"),
      ]);

      if (catRes.ok) {
        const cData = await catRes.json();
        const cats: CategoryOpt[] = cData.categories || [];
        setCategories(cats);
        if (!articleId && cats[0]) {
          setCategoryId((prev) => prev || cats[0].id);
        }
      } else {
        setError("Kategoriyalarni yuklashda xatolik yuz berdi.");
      }
      if (authRes.ok) {
        const aData = await authRes.json();
        const auths: AuthorOpt[] = aData.authors || [];
        setAuthors(auths);
        if (!articleId && auths[0]) {
          setAuthorId((prev) => prev || auths[0].id);
        }
      } else {
        setError("Mualliflarni yuklashda xatolik yuz berdi.");
      }
      if (listRes.ok) {
        const lData = await listRes.json();
        setInternalArticles((lData.articles || []).slice(0, 20));
      }

      if (articleId) {
        const res = await adminFetch(`/api/admin/articles/${articleId}`);
        if (res.ok) {
          const { article } = await res.json();
          setTitle(article.title);
          setSlug(article.slug);
          setExcerpt(article.excerpt);
          setContentHtml(article.contentHtml);
          setCoverImageUrl(article.coverImageUrl || "");
          setCoverImageAlt(article.coverImageAlt || "");
          setCoverImageCaption(article.coverImageCaption || "");
          setArticleType(article.articleType);
          setStatus(article.status);
          setIsFeatured(article.isFeatured);
          setIsBreaking(article.isBreaking);
          setIsEditorsPick(article.isEditorsPick);
          setIsAuthorColumn(article.isAuthorColumn);
          setCategoryId(article.categoryId);
          setAuthorId(article.authorId);
          setTagsText((article.tags || []).map((t: { tag: { name: string } }) => t.tag.name).join(", "));
          setSeoTitle(article.seoTitle || "");
          setSeoDescription(article.seoDescription || "");
          setOgImageUrl(article.ogImageUrl || "");
          setCanonicalUrl(article.canonicalUrl || "");
          if (article.scheduledFor) {
            setScheduledFor(new Date(article.scheduledFor).toISOString().slice(0, 16));
          }
          try {
            setSources(JSON.parse(article.sourcesJson || "[]"));
          } catch {
            setSources([]);
          }
          setRevisions(article.revisions || []);
        } else {
          const errData = await res.json().catch(() => ({}));
          setError(errData.error || "Maqola ma’lumotlari yuklanmadi.");
        }
      }
    } catch {
      setError("Server bilan bog‘lanishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  // Local autosave draft recovery backup every 12 seconds
  useEffect(() => {
    if (!title) return;
    const key = `turan_autosave_${articleId || "new"}`;
    const timer = setTimeout(() => {
      window.localStorage.setItem(
        key,
        JSON.stringify({ title, excerpt, contentHtml, savedAt: new Date().toISOString() })
      );
      setAutosaveNote(`${t.autosavedAt} ${new Date().toLocaleTimeString()}`);
    }, 3000);
    return () => clearTimeout(timer);
  }, [title, excerpt, contentHtml, articleId]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "covers");
      fd.append("altText", coverImageAlt || title || file.name);
      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Muqova rasmi yuklanmadi.");
        return;
      }
      if (data.media?.publicUrl) {
        setCoverImageUrl(data.media.publicUrl);
      }
    } catch {
      setError("Muqova rasmini yuklashda tarmoq xatoligi yuz berdi.");
    } finally {
      e.target.value = "";
    }
  };

  const saveArticle = async (targetStatus: string) => {
    setError("");
    setInfo("");

    const activeCategoryId = categoryId || categories[0]?.id || "";
    const activeAuthorId = authorId || authors[0]?.id || "";
    const strippedBody = contentHtml.replace(/<[^>]*>/g, "").trim();
    const hasEmbeddedMedia = /<(img|iframe|video|table|hr)\b/i.test(contentHtml);

    if (title.trim().length < 2) {
      setError("Sarlavhani kiriting (kamida 2 ta belgi).");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!strippedBody && !hasEmbeddedMedia) {
      setError("Maqola matni bo‘sh bo‘lishi mumkin emas.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!activeCategoryId || !activeAuthorId) {
      setError("Kategoriya va muallifni tanlang.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        excerpt: excerpt.trim(),
        contentHtml,
        coverImageUrl: coverImageUrl.trim() || null,
        coverImageAlt: coverImageAlt.trim(),
        coverImageCaption: coverImageCaption.trim(),
        articleType,
        status: targetStatus,
        isFeatured,
        isBreaking,
        isEditorsPick,
        isAuthorColumn: isAuthorColumn || articleType === "OPINION",
        categoryId: activeCategoryId,
        authorId: activeAuthorId,
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        ogImageUrl: ogImageUrl.trim() || null,
        canonicalUrl: canonicalUrl.trim() || null,
        sources: sources.filter((s) => s.label.trim() && s.url.trim()),
        scheduledFor:
          targetStatus === "SCHEDULED" && scheduledFor ? new Date(scheduledFor).toISOString() : null,
        changeSummary: changeSummary.trim(),
      };

      const url = articleId ? `/api/admin/articles/${articleId}` : "/api/admin/articles";
      const method = articleId ? "PATCH" : "POST";

      const res = await adminFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          setError("Sessiya tugagan. Iltimos, qayta tizimga kiring.");
        } else {
          setError(data.error || "Saqlashda xatolik yuz berdi.");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      setStatus(data.article.status);
      setSlug(data.article.slug);
      setExcerpt(data.article.excerpt || excerpt);
      setInfo(`${t.savedMsg} (${data.article.status}).`);
      notifyContentUpdated();
      router.refresh();
      if (!articleId) {
        router.replace(href(`/articles/${data.article.id}`));
      } else {
        await loadData();
      }
    } catch {
      setError("Server bilan bog‘lanishda xatolik yuz berdi. Qayta urinib ko‘ring.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  const restoreRevision = async (revisionId: string) => {
    if (!articleId) return;
    setError("");
    try {
      const res = await adminFetch(`/api/admin/articles/${articleId}/restore`, {
        method: "POST",
        body: JSON.stringify({ revisionId }),
      });
      if (res.ok) {
        setInfo(t.restoredMsg);
        notifyContentUpdated();
        router.refresh();
        await loadData();
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Versiyani tiklashda xatolik.");
      }
    } catch {
      setError("Server bilan bog‘lanishda xatolik yuz berdi.");
    }
  };

  const deleteArticle = async () => {
    if (!articleId) return;
    setError("");
    try {
      const res = await adminFetch(`/api/admin/articles/${articleId}`, { method: "DELETE" });
      if (res.ok) {
        notifyContentUpdated();
        router.refresh();
        router.replace(href("/articles"));
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "O‘chirishda xatolik yuz berdi.");
      }
    } catch {
      setError("Server bilan bog‘lanishda xatolik yuz berdi.");
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm">{t.loading}</div>;
  }

  return (
    <div className="space-y-6">
      {error && <div className="p-3 bg-red-950/20 border border-red-600 text-red-500 text-xs">{error}</div>}
      {info && <div className="p-3 bg-emerald-950/20 border border-emerald-600 text-emerald-600 dark:text-emerald-300 text-xs">{info}</div>}

      {/* Top Action Bar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <span className="px-2.5 py-1 bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C] font-bold uppercase tracking-wider">
            {t.statusLabel} {status}
          </span>
          {status === "PUBLISHED" && slug && (
            <a
              href={`/maqola/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#C5A15B] text-[#A48240] dark:text-[#D8BA7D] font-semibold hover:bg-[#C5A15B]/10"
            >
              <ExternalLink className="w-3 h-3" />
              <span>/maqola/{slug}</span>
            </a>
          )}
          {autosaveNote && <span className="text-[var(--text-muted)]">{autosaveNote}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B]"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t.preview}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveArticle("DRAFT")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#101C2C] dark:border-[#C5A15B]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{t.saveDraft}</span>
          </button>

          {canPublish && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveArticle("PUBLISHED")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#C5A15B] text-[#101C2C] hover:bg-[#D8BA7D]"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.publishNow}</span>
              </button>
              {articleId && status === "PUBLISHED" && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveArticle("UNPUBLISHED")}
                  className="px-3 py-2 text-xs border border-amber-600 text-amber-600"
                >
                  {t.unpublish}
                </button>
              )}
              {articleId && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveArticle("ARCHIVED")}
                  className="px-3 py-2 text-xs border border-[var(--border-subtle)]"
                >
                  {t.archive}
                </button>
              )}
            </>
          )}

          {articleId && canDelete && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs bg-red-600 text-white"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.deleteBtn}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">{t.titleLabel}</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.titlePlaceholder}
                className="w-full px-4 py-3 font-serif text-xl font-bold bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">{t.excerptLabel}</label>
              <textarea
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder={t.excerptPlaceholder}
                className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">{t.bodyLabel}</label>
              <RichTextEditor value={contentHtml} onChange={setContentHtml} internalArticles={internalArticles} />
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base">{t.sourcesTitle}</h3>
              <button
                type="button"
                onClick={() => setSources([...sources, { label: "", url: "" }])}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 border border-[#C5A15B] text-[#A48240] dark:text-[#D8BA7D]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addSource}</span>
              </button>
            </div>
            {sources.map((src, i) => (
              <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={src.label}
                  onChange={(e) => {
                    const next = [...sources];
                    next[i].label = e.target.value;
                    setSources(next);
                  }}
                  placeholder={t.sourceNamePlaceholder}
                  className="px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                />
                <input
                  type="url"
                  value={src.url}
                  onChange={(e) => {
                    const next = [...sources];
                    next[i].url = e.target.value;
                    setSources(next);
                  }}
                  placeholder="https://..."
                  className="px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                />
              </div>
            ))}
          </div>

          {revisions.length > 0 && (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
              <h3 className="font-serif font-bold text-base flex items-center gap-2">
                <History className="w-4 h-4 text-[#C5A15B]" />
                <span>{t.revisionsTitle} ({revisions.length})</span>
              </h3>
              <div className="divide-y divide-[var(--border-subtle)]">
                {revisions.map((rev) => (
                  <div key={rev.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="font-semibold">{t.versionPrefix}{rev.revisionNumber}</span> — {rev.changeSummary || rev.title}
                      <div className="text-[var(--text-muted)]">
                        {rev.editedBy?.fullName} • {new Date(rev.createdAt).toISOString().slice(0, 16).replace("T", " ")}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreRevision(rev.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--border-subtle)] hover:border-[#C5A15B]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.restoreBtn}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
            <h3 className="font-serif font-bold text-base border-b border-[var(--border-subtle)] pb-2">
              {t.classificationTitle}
            </h3>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.materialTypeLabel}</label>
              <select
                value={articleType}
                onChange={(e) => setArticleType(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              >
                <option value="NEWS">NEWS</option>
                <option value="ANALYSIS">ANALYSIS</option>
                <option value="OPINION">OPINION</option>
                <option value="SPONSORED">SPONSORED</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.categoryLabel}</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.authorLabel}</label>
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.tagsLabel}</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Geosiyosat, Diplomatiya, AI"
                className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                <span>{t.flagFeatured}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isBreaking} onChange={(e) => setIsBreaking(e.target.checked)} />
                <span>{t.flagBreaking}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isEditorsPick} onChange={(e) => setIsEditorsPick(e.target.checked)} />
                <span>{t.flagEditorsPick}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isAuthorColumn} onChange={(e) => setIsAuthorColumn(e.target.checked)} />
                <span>{t.flagAuthorColumn}</span>
              </label>
            </div>

            {canPublish && (
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <label className="block text-xs font-semibold">{t.scheduledLabel}</label>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                />
                <button
                  type="button"
                  disabled={saving || !scheduledFor}
                  onClick={() => saveArticle("SCHEDULED")}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold bg-[#101C2C] text-[#F5F2EA] dark:bg-[#243A57] disabled:opacity-50"
                >
                  <Clock className="w-3.5 h-3.5 text-[#C5A15B]" />
                  <span>{t.scheduleBtn}</span>
                </button>
              </div>
            )}
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h3 className="font-serif font-bold text-base">{t.coverTitle}</h3>
            {coverImageUrl && (
              <img src={coverImageUrl} alt={coverImageAlt} className="w-full h-36 object-cover border border-[var(--border-subtle)]" />
            )}
            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs border border-[#C5A15B] cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span>{t.uploadNewImage}</span>
              <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
            </label>
            <input
              type="text"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder={t.coverUrlPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={coverImageAlt}
              onChange={(e) => setCoverImageAlt(e.target.value)}
              placeholder={t.coverAltPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={coverImageCaption}
              onChange={(e) => setCoverImageCaption(e.target.value)}
              placeholder={t.coverCaptionPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h3 className="font-serif font-bold text-base">{t.seoTitle}</h3>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={t.slugPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder={t.seoTitlePlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder={t.seoDescPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={ogImageUrl}
              onChange={(e) => setOgImageUrl(e.target.value)}
              placeholder={t.ogImagePlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              placeholder={t.canonicalPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              placeholder={t.changeSummaryPlaceholder}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-page)] text-[var(--text-primary)] max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#C5A15B] p-8 space-y-5">
            <div className="flex justify-between items-center border-b border-[var(--border-subtle)] pb-3">
              <span className="text-xs uppercase tracking-widest text-[#C5A15B] font-bold">
                {t.previewModalTitle}
              </span>
              <button type="button" onClick={() => setShowPreview(false)} className="px-3 py-1 text-xs border border-[var(--border-subtle)]">
                {t.close}
              </button>
            </div>
            <h1 className="font-serif text-3xl font-bold">{title || t.titlePlaceholder}</h1>
            <p className="text-base text-[var(--text-secondary)]">{excerpt}</p>
            {coverImageUrl && <img src={coverImageUrl} alt={coverImageAlt} className="w-full max-h-80 object-cover" />}
            <div className="editorial-prose" dangerouslySetInnerHTML={{ __html: contentHtml }} />
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-surface)] border border-red-600 max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold">{t.deleteModalTitle}</h3>
            <p className="text-sm text-[var(--text-muted)]">
              “{title}” {t.deleteModalBody}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-xs border border-[var(--border-subtle)]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={deleteArticle}
                className="px-4 py-2 text-xs font-bold bg-red-600 text-white"
              >
                {t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
