"use client";

import React, { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { formatLocalizedDate } from "@/lib/i18n";

interface ApprovedComment {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export function CommentsSection({
  articleId,
  commentsEnabled,
  initialComments,
}: {
  articleId: string;
  commentsEnabled: boolean;
  initialComments: ApprovedComment[];
}) {
  const { lang, t } = useLanguage();
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/public/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, authorName, authorEmail, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || t.comments.genericError);
        return;
      }
      setStatus("success");
      setFeedback(data.message);
      setAuthorName("");
      setAuthorEmail("");
      setBody("");
    } catch {
      setStatus("error");
      setFeedback(t.comments.networkError);
    }
  };

  return (
    <section className="mt-12 pt-10 border-t-2 border-[var(--border-subtle)] space-y-8">
      <div className="flex items-center gap-2.5">
        <MessageSquare className="w-5 h-5 text-[#C5A15B]" />
        <h2 className="font-serif text-2xl font-bold">
          {t.comments.title} ({initialComments.length})
        </h2>
      </div>

      {initialComments.length > 0 ? (
        <div className="space-y-4">
          {initialComments.map((c) => (
            <div key={c.id} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{c.authorName}</span>
                <span className="text-[var(--text-muted)]">
                  {formatLocalizedDate(c.createdAt, lang)}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">{t.comments.empty}</p>
      )}

      {commentsEnabled ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4"
        >
          <h3 className="font-serif text-lg font-bold">{t.comments.leaveComment}</h3>
          <p className="text-xs text-[var(--text-muted)]">{t.comments.moderationNote}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder={t.comments.namePlaceholder}
              className="px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
            />
            <input
              type="email"
              required
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              placeholder={t.comments.emailPlaceholder}
              className="px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
            />
          </div>
          <textarea
            required
            minLength={5}
            maxLength={2000}
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t.comments.bodyPlaceholder}
            className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-widest font-semibold bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C] hover:opacity-90 disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{status === "loading" ? t.comments.submitting : t.comments.submit}</span>
          </button>

          {status === "success" && <p className="text-xs text-emerald-600 dark:text-emerald-400">{feedback}</p>}
          {status === "error" && <p className="text-xs text-red-500">{feedback}</p>}
        </form>
      ) : (
        <div className="p-4 border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          {t.comments.disabled}
        </div>
      )}
    </section>
  );
}
