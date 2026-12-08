"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function NewsletterBox() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/public/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || t.newsletter.genericError);
        return;
      }
      setStatus("success");
      setMessage(data.message);
      setEmail("");
      setName("");
    } catch {
      setStatus("error");
      setMessage(t.newsletter.networkError);
    }
  };

  return (
    <section className="bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/40 p-8 sm:p-10">
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C5A15B] font-semibold">
            <Mail className="w-4 h-4" />
            <span>{t.newsletter.eyebrow}</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold">{t.newsletter.title}</h2>
          <p className="text-sm text-[#D4D0C5] leading-relaxed">{t.newsletter.description}</p>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.newsletter.namePlaceholder}
              className="px-4 py-3 text-sm bg-[#171B22] border border-[#243A57] text-[#F5F2EA] placeholder:text-[#9299A3] focus:outline-none focus:border-[#C5A15B]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.newsletter.emailPlaceholder}
              className="px-4 py-3 text-sm bg-[#171B22] border border-[#243A57] text-[#F5F2EA] placeholder:text-[#9299A3] focus:outline-none focus:border-[#C5A15B]"
            />
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full sm:w-auto px-6 py-3 text-xs uppercase tracking-widest font-bold bg-[#C5A15B] text-[#101C2C] hover:bg-[#D8BA7D] transition-colors disabled:opacity-60"
          >
            {status === "loading" ? t.newsletter.submitting : t.newsletter.submit}
          </button>

          {status === "success" && (
            <p className="text-xs text-[#D8BA7D] flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{message}</span>
            </p>
          )}
          {status === "error" && <p className="text-xs text-red-400 pt-1">{message}</p>}
        </form>
      </div>
    </section>
  );
}
