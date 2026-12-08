"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";
import { buildAdminUrl } from "@/lib/admin-path";

function ResetForm({ adminBasePath }: { adminBasePath: string }) {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).resetPassword;
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/password-reset", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || t.errGeneric);
      return;
    }
    setDone(true);
  };

  return (
    <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[#C5A15B]/50 p-8 space-y-5">
      <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
      {done ? (
        <div className="space-y-4">
          <p className="text-sm text-emerald-600 dark:text-emerald-300">{t.success}</p>
          <Link
            href={buildAdminUrl(adminBasePath, "/login")}
            className="inline-block px-5 py-2.5 text-xs uppercase font-bold bg-[#C5A15B] text-[#101C2C]"
          >
            {t.goToLogin}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={10}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t.placeholder}
            className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" className="w-full py-2.5 text-xs uppercase font-bold bg-[#0D8A9E] text-white">
            {t.submit}
          </button>
        </form>
      )}
    </div>
  );
}

export function ResetPasswordClient({ adminBasePath }: { adminBasePath: string }) {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).resetPassword;
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex items-center justify-center p-4">
      <Suspense fallback={<div>{t.loading}</div>}>
        <ResetForm adminBasePath={adminBasePath} />
      </Suspense>
    </div>
  );
}
