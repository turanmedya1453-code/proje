"use client";

import React, { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function ContactForm() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || t.contact.genericError);
        return;
      }
      setStatus("success");
      setFeedback(data.message);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback(t.contact.networkError);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 space-y-4">
      <h2 className="font-serif text-2xl font-bold">{t.contact.formTitle}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.contact.namePlaceholder}
          className="px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.contact.emailPlaceholder}
          className="px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
        />
      </div>
      <input
        type="text"
        required
        minLength={3}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder={t.contact.subjectPlaceholder}
        className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
      />
      <textarea
        required
        minLength={10}
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={t.contact.messagePlaceholder}
        className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-widest font-bold bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C] disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        <span>{status === "loading" ? t.contact.submitting : t.contact.submit}</span>
      </button>
      {status === "success" && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedback}</span>
        </p>
      )}
      {status === "error" && <p className="text-xs text-red-500">{feedback}</p>}
    </form>
  );
}
